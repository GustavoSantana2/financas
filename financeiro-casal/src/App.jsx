import React, { useState, useEffect, useContext, useReducer, useMemo, createContext } from 'react';
import { 
  Home, PlusCircle, List as ListIcon, PieChart, Target, CreditCard, 
  Settings, Wallet, TrendingUp, TrendingDown, Trash2, Edit, CheckCircle, 
  Menu, X, Heart, Users, Calendar, AlertCircle, LogOut, Download, Upload,
  ArrowUpCircle, ArrowDownCircle, Search, Filter, Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, PieChart as RechartsPieChart, Pie, Cell, LineChart, Line 
} from 'recharts';

// --- ESTILOS GLOBAIS ---
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap');
    body {
      background-color: #0f0f1a;
      color: #ffffff;
      font-family: 'DM Sans', sans-serif;
      margin: 0;
      overflow-x: hidden;
    }
    .font-display { font-family: 'Playfair Display', serif; }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: #0f0f1a; }
    ::-webkit-scrollbar-thumb { background: #1e1b4b; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: #f472b6; }
    .glass-panel {
      background: rgba(30, 27, 75, 0.6);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(244, 114, 182, 0.15);
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
    }
  `}</style>
);

// --- CONSTANTES E DADOS ---
const CATEGORIAS_RECEITA = [
  { id: 'salario', nome: 'Salário', icone: '💼' },
  { id: 'freelance', nome: 'Freelance / Renda Extra', icone: '💡' },
  { id: 'aluguel', nome: 'Aluguel Recebido', icone: '🏠' },
  { id: 'investimentos', nome: 'Investimentos', icone: '💰' },
  { id: 'presente', nome: 'Presente / Doação', icone: '🎁' },
  { id: 'outros_r', nome: 'Outros', icone: '📦' }
];

const CATEGORIAS_DESPESA = [
  { id: 'moradia', nome: 'Moradia', icone: '🏠' },
  { id: 'alimentacao', nome: 'Alimentação', icone: '🛒' },
  { id: 'transporte', nome: 'Transporte', icone: '🚗' },
  { id: 'saude', nome: 'Saúde', icone: '💊' },
  { id: 'educacao', nome: 'Educação', icone: '🎓' },
  { id: 'vestuario', nome: 'Vestuário', icone: '👗' },
  { id: 'lazer', nome: 'Lazer', icone: '🎭' },
  { id: 'tecnologia', nome: 'Tecnologia', icone: '💻' },
  { id: 'viagens', nome: 'Viagens', icone: '✈️' },
  { id: 'dividas', nome: 'Dívidas', icone: '💳' },
  { id: 'pets', nome: 'Pets', icone: '🐾' },
  { id: 'pessoal', nome: 'Pessoal', icone: '💅' },
  { id: 'outros_d', nome: 'Outros', icone: '📦' }
];

const CORES = { A: '#3b82f6', B: '#ec4899', conjunto: '#fbbf24', receita: '#10b981', despesa: '#ef4444' };

const generateId = () => typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).substring(2);
const formatarMoeda = (valor) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor || 0);

// --- ESTADO GLOBAL (CONTEXTO & REDUCER) ---
const initialState = { casal: null, transacoes: [], metas: [], contas: [] };

function financeReducer(state, action) {
  let newState;
  switch (action.type) {
    case 'SET_CASAL': newState = { ...state, casal: action.payload }; break;
    case 'ADD_TRANSACTIONS': newState = { ...state, transacoes: [...action.payload, ...state.transacoes] }; break;
    case 'ADD_TRANSACTION': newState = { ...state, transacoes: [action.payload, ...state.transacoes] }; break;
    case 'UPDATE_TRANSACTION': newState = { ...state, transacoes: state.transacoes.map(t => t.id === action.payload.id ? action.payload : t) }; break;
    case 'DELETE_TRANSACTION': newState = { ...state, transacoes: state.transacoes.filter(t => t.id !== action.payload) }; break;
    case 'ADD_META': newState = { ...state, metas: [...state.metas, action.payload] }; break;
    case 'UPDATE_META': newState = { ...state, metas: state.metas.map(m => m.id === action.payload.id ? action.payload : m) }; break;
    case 'DELETE_META': newState = { ...state, metas: state.metas.filter(m => m.id !== action.payload) }; break;
    case 'ADD_CONTA': newState = { ...state, contas: [...state.contas, action.payload] }; break;
    case 'DELETE_CONTA': newState = { ...state, contas: state.contas.filter(c => c.id !== action.payload) }; break;
    case 'CLEAR_DATA': newState = { casal: state.casal, transacoes: [], metas: [], contas: [] }; break;
    case 'IMPORT_DATA': newState = action.payload; break;
    default: return state;
  }
  localStorage.setItem('couple_finance', JSON.stringify(newState));
  return newState;
}

const FinanceContext = createContext();

const FinanceProvider = ({ children }) => {
  const [state, dispatch] = useReducer(financeReducer, initialState, () => {
    const localData = localStorage.getItem('couple_finance');
    return localData ? JSON.parse(localData) : initialState;
  });
  const [toast, setToast] = useState(null);
  const [filtroData, setFiltroData] = useState({ mes: new Date().getMonth(), ano: new Date().getFullYear() });

  const showToast = (mensagem, tipo = 'sucesso') => {
    setToast({ mensagem, tipo });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <FinanceContext.Provider value={{ state, dispatch, showToast, filtroData, setFiltroData }}>
      {children}
      {toast && <Toast mensagem={toast.mensagem} tipo={toast.tipo} />}
    </FinanceContext.Provider>
  );
};

// --- COMPONENTES REUTILIZÁVEIS ---
const Card = ({ children, className = '', noPadding = false }) => (
  <div className={`glass-panel rounded-2xl transition-all duration-300 hover:shadow-[#f472b6]/10 hover:-translate-y-1 ${noPadding ? '' : 'p-6'} ${className}`}>
    {children}
  </div>
);

const Badge = ({ perfil }) => {
  const { state: { casal } } = useContext(FinanceContext);
  if (!casal) return null;
  const configs = {
    A: { nome: casal.nomeA, bg: 'bg-blue-500/20', text: 'text-blue-300', border: 'border-blue-500/30' },
    B: { nome: casal.nomeB, bg: 'bg-pink-500/20', text: 'text-pink-300', border: 'border-pink-500/30' },
    conjunto: { nome: 'Conjunto', bg: 'bg-amber-500/20', text: 'text-amber-300', border: 'border-amber-500/30' }
  };
  const c = configs[perfil] || configs.conjunto;
  return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border} shadow-sm backdrop-blur-md`}>{c.nome}</span>;
};

const ValorDisplay = ({ valor, tipo, className = '' }) => (
  <span className={`font-semibold tracking-wide ${tipo === 'receita' ? 'text-emerald-400' : tipo === 'despesa' ? 'text-rose-400' : 'text-white'} ${className}`}>
    {tipo === 'despesa' ? '- ' : tipo === 'receita' ? '+ ' : ''}{formatarMoeda(valor)}
  </span>
);

const Toast = ({ mensagem, tipo }) => (
  <div className="fixed bottom-6 right-6 z-50 animate-bounce">
    <div className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl backdrop-blur-md border ${tipo === 'sucesso' ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-100' : 'bg-rose-500/20 border-rose-500/30 text-rose-100'}`}>
      {tipo === 'sucesso' ? <CheckCircle size={20} className="text-emerald-400" /> : <AlertCircle size={20} className="text-rose-400" />}
      <span className="font-medium">{mensagem}</span>
    </div>
  </div>
);

const Modal = ({ isOpen, onClose, titulo, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="glass-panel w-full max-w-lg rounded-2xl shadow-2xl relative overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-white/5 bg-white/5">
          <h3 className="text-xl font-display font-semibold text-white">{titulo}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors"><X size={24} /></button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

const EmptyState = ({ mensagem, icone: Icon }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center glass-panel rounded-2xl border-dashed">
    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 text-pink-400">
      {Icon ? <Icon size={32} /> : <Sparkles size={32} />}
    </div>
    <p className="text-lg font-medium text-gray-300 max-w-sm">{mensagem}</p>
  </div>
);

// --- SEÇÕES DO APP ---

// 0. ONBOARDING
const Onboarding = () => {
  const { dispatch, showToast } = useContext(FinanceContext);
  const [form, setForm] = useState({ nomeA: '', nomeB: '', nomeCasal: '', avatarA: '👨', avatarB: '👩' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nomeA || !form.nomeB || !form.nomeCasal) return showToast('Preencha todos os campos!', 'erro');
    dispatch({ type: 'SET_CASAL', payload: form });
    showToast('Jornada iniciada com sucesso! 💖');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1e1b4b] via-[#0f0f1a] to-[#0f0f1a]">
      <Card className="w-full max-w-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-pink-500 to-amber-500" />
        <div className="text-center mb-8">
          <Heart className="w-16 h-16 mx-auto text-pink-500 mb-4 animate-pulse drop-shadow-[0_0_15px_rgba(244,114,182,0.5)]" />
          <h1 className="text-3xl font-display font-bold text-white mb-2">Bem-vindos</h1>
          <p className="text-gray-400 text-sm">Organizem suas finanças e alcancem seus sonhos juntos.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-blue-300 mb-1">Nome do(a) Parceiro(a) A</label>
            <input type="text" className="w-full bg-black/20 border border-blue-500/30 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" placeholder="Ex: João" value={form.nomeA} onChange={e => setForm({...form, nomeA: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-pink-300 mb-1">Nome do(a) Parceiro(a) B</label>
            <input type="text" className="w-full bg-black/20 border border-pink-500/30 rounded-lg p-3 text-white focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-all" placeholder="Ex: Maria" value={form.nomeB} onChange={e => setForm({...form, nomeB: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-amber-300 mb-1">Nome do Casal</label>
            <input type="text" className="w-full bg-black/20 border border-amber-500/30 rounded-lg p-3 text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all" placeholder="Ex: João & Maria" value={form.nomeCasal} onChange={e => setForm({...form, nomeCasal: e.target.value})} />
          </div>
          <button type="submit" className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold py-3.5 px-4 rounded-lg shadow-lg hover:shadow-pink-500/25 transition-all transform hover:-translate-y-0.5 mt-4">
            Começar Nossa Jornada 💑
          </button>
        </form>
      </Card>
    </div>
  );
};

// 1. DASHBOARD
const Dashboard = () => {
  const { state: { casal, transacoes }, filtroData } = useContext(FinanceContext);

  const transacoesMes = useMemo(() => transacoes.filter(t => {
    const d = new Date(t.data);
    return d.getMonth() === filtroData.mes && d.getFullYear() === filtroData.ano;
  }), [transacoes, filtroData]);

  const calcResumo = (perfil) => {
    const tPerfil = perfil === 'todos' ? transacoesMes : transacoesMes.filter(t => t.perfil === perfil);
    const rec = tPerfil.filter(t => t.tipo === 'receita').reduce((a, b) => a + b.valor, 0);
    const des = tPerfil.filter(t => t.tipo === 'despesa').reduce((a, b) => a + b.valor, 0);
    return { receitas: rec, despesas: des, saldo: rec - des };
  };

  const rTotal = calcResumo('todos');
  const rA = calcResumo('A');
  const rB = calcResumo('B');
  const rConjunto = calcResumo('conjunto');

  // Dados para gráficos
  const dadosPizza = useMemo(() => {
    const despesas = transacoesMes.filter(t => t.tipo === 'despesa');
    const map = {};
    despesas.forEach(d => {
      const cat = CATEGORIAS_DESPESA.find(c => c.id === d.categoria)?.nome || 'Outros';
      map[cat] = (map[cat] || 0) + d.valor;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [transacoesMes]);

  const colorsPizza = ['#f472b6', '#8b5cf6', '#3b82f6', '#10b981', '#fbbf24', '#ef4444', '#6366f1'];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Totais Superiores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-amber-500 bg-gradient-to-br from-[#1e1b4b] to-[#2e1065]/50">
          <p className="text-amber-200/80 text-sm font-medium uppercase tracking-wider mb-1">Saldo Total do Casal</p>
          <h2 className="text-4xl font-display font-bold text-white mb-2">{formatarMoeda(rTotal.saldo)}</h2>
          <p className="text-xs text-gray-400">Soma de todas as contas neste mês</p>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-500/20 rounded-lg"><TrendingUp size={20} className="text-emerald-400" /></div>
            <p className="text-emerald-200/80 text-sm font-medium uppercase tracking-wider">Receitas do Mês</p>
          </div>
          <h2 className="text-3xl font-display font-bold text-emerald-400">{formatarMoeda(rTotal.receitas)}</h2>
        </Card>
        <Card className="border-l-4 border-l-rose-500">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-rose-500/20 rounded-lg"><TrendingDown size={20} className="text-rose-400" /></div>
            <p className="text-rose-200/80 text-sm font-medium uppercase tracking-wider">Despesas do Mês</p>
          </div>
          <h2 className="text-3xl font-display font-bold text-rose-400">{formatarMoeda(rTotal.despesas)}</h2>
        </Card>
      </div>

      {/* Cards Individuais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-display font-semibold text-blue-300 flex items-center gap-2">{casal.avatarA} {casal.nomeA}</h3>
            <Badge perfil="A" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-end"><span className="text-sm text-gray-400">Saldo</span><span className="text-xl font-bold text-white">{formatarMoeda(rA.saldo)}</span></div>
            <div className="w-full h-px bg-white/10"></div>
            <div className="flex justify-between"><span className="text-xs text-emerald-400 flex items-center gap-1"><ArrowUpCircle size={12}/> {formatarMoeda(rA.receitas)}</span><span className="text-xs text-rose-400 flex items-center gap-1">{formatarMoeda(rA.despesas)} <ArrowDownCircle size={12}/></span></div>
          </div>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-display font-semibold text-pink-300 flex items-center gap-2">{casal.avatarB} {casal.nomeB}</h3>
            <Badge perfil="B" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-end"><span className="text-sm text-gray-400">Saldo</span><span className="text-xl font-bold text-white">{formatarMoeda(rB.saldo)}</span></div>
            <div className="w-full h-px bg-white/10"></div>
            <div className="flex justify-between"><span className="text-xs text-emerald-400 flex items-center gap-1"><ArrowUpCircle size={12}/> {formatarMoeda(rB.receitas)}</span><span className="text-xs text-rose-400 flex items-center gap-1">{formatarMoeda(rB.despesas)} <ArrowDownCircle size={12}/></span></div>
          </div>
        </Card>
        <Card className="relative overflow-hidden border-amber-500/30">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-display font-semibold text-amber-300 flex items-center gap-2">🤝 Conta Conjunta</h3>
            <Badge perfil="conjunto" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-end"><span className="text-sm text-gray-400">Saldo</span><span className="text-xl font-bold text-white">{formatarMoeda(rConjunto.saldo)}</span></div>
            <div className="w-full h-px bg-white/10"></div>
            <div className="flex justify-between"><span className="text-xs text-emerald-400 flex items-center gap-1"><ArrowUpCircle size={12}/> {formatarMoeda(rConjunto.receitas)}</span><span className="text-xs text-rose-400 flex items-center gap-1">{formatarMoeda(rConjunto.despesas)} <ArrowDownCircle size={12}/></span></div>
          </div>
        </Card>
      </div>

      {/* Gráficos e Transações */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-display font-semibold mb-6 flex items-center gap-2 text-pink-200"><PieChart size={20}/> Distribuição de Despesas</h3>
          {dadosPizza.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie data={dadosPizza} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                    {dadosPizza.map((_, index) => <Cell key={`cell-${index}`} fill={colorsPizza[index % colorsPizza.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value) => formatarMoeda(value)} contentStyle={{ backgroundColor: '#1e1b4b', borderColor: '#f472b6', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState text="Nenhuma despesa para exibir" icone={Heart} />}
        </Card>

        <Card>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-display font-semibold text-pink-200 flex items-center gap-2"><ListIcon size={20}/> Últimas Transações</h3>
          </div>
          {transacoes.slice(0, 5).length > 0 ? (
            <div className="space-y-4">
              {transacoes.slice(0, 5).map(t => {
                const categorias = t.tipo === 'receita' ? CATEGORIAS_RECEITA : CATEGORIAS_DESPESA;
                const cat = categorias.find(c => c.id === t.categoria) || { icone: '📦', nome: 'Outros' };
                return (
                  <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-black/20 flex items-center justify-center text-xl shadow-inner">{cat.icone}</div>
                      <div>
                        <p className="font-medium text-white text-sm">{t.descricao}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-400">{new Date(t.data).toLocaleDateString('pt-BR')}</span>
                          <Badge perfil={t.perfil} />
                        </div>
                      </div>
                    </div>
                    <ValorDisplay valor={t.valor} tipo={t.tipo} />
                  </div>
                );
              })}
            </div>
          ) : <EmptyState text="Nenhuma transação registrada" icone={Sparkles} />}
        </Card>
      </div>
    </div>
  );
};

// 2. NOVA TRANSAÇÃO
const NovaTransacao = ({ transacaoEditavel = null, onSaved = () => {} }) => {
  const { dispatch, showToast, state: { casal } } = useContext(FinanceContext);
  const [form, setForm] = useState(transacaoEditavel || {
    tipo: 'despesa', perfil: 'conjunto', valor: '', descricao: '',
    categoria: '', data: new Date().toISOString().split('T')[0], observacao: '', recorrente: false, frequencia: 'mensal'
  });

  const categorias = form.tipo === 'receita' ? CATEGORIAS_RECEITA : CATEGORIAS_DESPESA;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.valor || form.valor <= 0) return showToast('Valor deve ser maior que zero', 'erro');
    if (!form.descricao || form.descricao.length < 3) return showToast('Descrição muito curta', 'erro');
    if (!form.categoria) return showToast('Selecione uma categoria', 'erro');

    const payload = { ...form, valor: parseFloat(form.valor), id: form.id || generateId(), criadoEm: form.criadoEm || new Date().toISOString() };
    
    if (form.id) {
      dispatch({ type: 'UPDATE_TRANSACTION', payload });
      showToast('Transação atualizada!');
    } else {
      dispatch({ type: 'ADD_TRANSACTION', payload });
      showToast('Lançamento registrado com sucesso! 💸');
      setForm({ ...form, valor: '', descricao: '', observacao: '', categoria: '' });
    }
    onSaved();
  };

  return (
    <Card className="max-w-2xl mx-auto border-t-4 border-t-pink-500 animate-fade-in">
      <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
        <div className="p-3 bg-pink-500/20 rounded-xl text-pink-400"><PlusCircle size={24} /></div>
        <div>
          <h2 className="text-2xl font-display font-bold">{form.id ? 'Editar' : 'Novo'} Lançamento</h2>
          <p className="text-sm text-gray-400">Registre suas receitas e despesas.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-300 mb-2">Tipo</label>
            <div className="flex rounded-lg overflow-hidden bg-black/20 p-1 border border-white/10">
              <button type="button" onClick={() => setForm({...form, tipo: 'receita', categoria: ''})} className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${form.tipo === 'receita' ? 'bg-emerald-500/20 text-emerald-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}>Receita 🟢</button>
              <button type="button" onClick={() => setForm({...form, tipo: 'despesa', categoria: ''})} className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${form.tipo === 'despesa' ? 'bg-rose-500/20 text-rose-400 shadow-sm' : 'text-gray-400 hover:text-white'}`}>Despesa 🔴</button>
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-300 mb-2">Perfil</label>
            <select className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none appearance-none" value={form.perfil} onChange={e => setForm({...form, perfil: e.target.value})}>
              <option value="A" className="bg-[#1e1b4b]">{casal.nomeA}</option>
              <option value="B" className="bg-[#1e1b4b]">{casal.nomeB}</option>
              <option value="conjunto" className="bg-[#1e1b4b]">Conta Conjunta 🤝</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-300 mb-2">Valor (R$)</label>
            <input type="number" step="0.01" min="0" required className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-pink-500 font-medium text-lg" placeholder="0.00" value={form.valor} onChange={e => setForm({...form, valor: e.target.value})} />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-gray-300 mb-2">Data</label>
            <input type="date" required className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-pink-500 [color-scheme:dark]" value={form.data} onChange={e => setForm({...form, data: e.target.value})} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
          <input type="text" required minLength="3" className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-pink-500" placeholder="Ex: Aluguel, Mercado, Salário..." value={form.descricao} onChange={e => setForm({...form, descricao: e.target.value})} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {categorias.map(cat => (
              <button type="button" key={cat.id} onClick={() => setForm({...form, categoria: cat.id})} className={`p-2 rounded-lg border flex flex-col items-center justify-center gap-1 text-xs transition-all ${form.categoria === cat.id ? 'bg-pink-500/20 border-pink-500/50 text-white shadow-[0_0_10px_rgba(244,114,182,0.2)]' : 'bg-black/20 border-white/5 text-gray-400 hover:border-white/20 hover:text-gray-200'}`}>
                <span className="text-xl mb-1">{cat.icone}</span>
                <span className="text-center w-full truncate px-1">{cat.nome}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Observação (Opcional)</label>
          <textarea className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-pink-500 resize-none h-20" placeholder="Detalhes adicionais..." value={form.observacao} onChange={e => setForm({...form, observacao: e.target.value})} />
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-white/5">
          <input type="checkbox" id="recorrente" className="w-4 h-4 rounded border-gray-600 text-pink-500 focus:ring-pink-500 bg-black/20" checked={form.recorrente} onChange={e => setForm({...form, recorrente: e.target.checked})} />
          <label htmlFor="recorrente" className="text-sm text-gray-300">Despesa/Receita Recorrente</label>
        </div>

        {form.recorrente && (
          <div className="pl-6 animate-fade-in">
            <select className="w-full sm:w-1/2 bg-black/20 border border-white/10 rounded-lg p-2 text-sm text-white focus:ring-2 focus:ring-pink-500" value={form.frequencia} onChange={e => setForm({...form, frequencia: e.target.value})}>
              <option value="semanal" className="bg-[#1e1b4b]">Semanal</option>
              <option value="mensal" className="bg-[#1e1b4b]">Mensal</option>
              <option value="anual" className="bg-[#1e1b4b]">Anual</option>
            </select>
          </div>
        )}

        <button type="submit" className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg hover:shadow-pink-500/25 transition-all transform hover:-translate-y-0.5">
          {form.id ? 'Salvar Alterações' : 'Registrar Lançamento ✨'}
        </button>
      </form>
    </Card>
  );
};

// 3. EXTRATO
const Extrato = () => {
  const { state: { transacoes }, dispatch, showToast, filtroData } = useContext(FinanceContext);
  const [filtros, setFiltros] = useState({ perfil: 'todos', tipo: 'todos', categoria: 'todas', busca: '' });
  const [pagina, setPagina] = useState(1);
  const [editModal, setEditModal] = useState(null);
  const itensPorPagina = 10;

  const transacoesFiltradas = useMemo(() => {
    return transacoes.filter(t => {
      const d = new Date(t.data);
      const matchMes = d.getMonth() === filtroData.mes && d.getFullYear() === filtroData.ano;
      const matchPerfil = filtros.perfil === 'todos' || t.perfil === filtros.perfil;
      const matchTipo = filtros.tipo === 'todos' || t.tipo === filtros.tipo;
      const matchCat = filtros.categoria === 'todas' || t.categoria === filtros.categoria;
      const matchBusca = !filtros.busca || t.descricao.toLowerCase().includes(filtros.busca.toLowerCase());
      return matchMes && matchPerfil && matchTipo && matchCat && matchBusca;
    }).sort((a, b) => new Date(b.data) - new Date(a.data) || new Date(b.criadoEm) - new Date(a.criadoEm));
  }, [transacoes, filtroData, filtros]);

  const totalPaginas = Math.ceil(transacoesFiltradas.length / itensPorPagina) || 1;
  const transacoesPagina = transacoesFiltradas.slice((pagina - 1) * itensPorPagina, pagina * itensPorPagina);

  const totals = useMemo(() => {
    const rec = transacoesFiltradas.filter(t => t.tipo === 'receita').reduce((a, b) => a + b.valor, 0);
    const des = transacoesFiltradas.filter(t => t.tipo === 'despesa').reduce((a, b) => a + b.valor, 0);
    return { receitas: rec, despesas: des, saldo: rec - des };
  }, [transacoesFiltradas]);

  const handleDelete = (id) => {
    if (window.confirm('Tem certeza que deseja excluir este lançamento?')) {
      dispatch({ type: 'DELETE_TRANSACTION', payload: id });
      showToast('Lançamento excluído.');
    }
  };

  const todasCategorias = [...CATEGORIAS_RECEITA, ...CATEGORIAS_DESPESA];

  return (
    <div className="space-y-6 animate-fade-in">
      {editModal && (
        <Modal isOpen={!!editModal} onClose={() => setEditModal(null)} titulo="Editar Transação">
          <NovaTransacao transacaoEditavel={editModal} onSaved={() => setEditModal(null)} />
        </Modal>
      )}

      <Card>
        <div className="flex flex-col md:flex-row gap-4 mb-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="Buscar na descrição..." className="w-full pl-10 pr-4 py-2.5 bg-black/20 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-pink-500 outline-none" value={filtros.busca} onChange={e => setFiltros({...filtros, busca: e.target.value, pagina: 1})} />
          </div>
          <div className="flex flex-wrap md:flex-nowrap gap-2">
            <select className="bg-black/20 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-gray-200 focus:ring-2 focus:ring-pink-500 outline-none appearance-none" value={filtros.perfil} onChange={e => setFiltros({...filtros, perfil: e.target.value, pagina: 1})}>
              <option value="todos" className="bg-[#1e1b4b]">Todos os Perfis</option>
              <option value="A" className="bg-[#1e1b4b]">Pessoa A</option>
              <option value="B" className="bg-[#1e1b4b]">Pessoa B</option>
              <option value="conjunto" className="bg-[#1e1b4b]">Conjunto</option>
            </select>
            <select className="bg-black/20 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-gray-200 focus:ring-2 focus:ring-pink-500 outline-none appearance-none" value={filtros.tipo} onChange={e => setFiltros({...filtros, tipo: e.target.value, pagina: 1})}>
              <option value="todos" className="bg-[#1e1b4b]">Todos os Tipos</option>
              <option value="receita" className="bg-[#1e1b4b]">Receitas</option>
              <option value="despesa" className="bg-[#1e1b4b]">Despesas</option>
            </select>
            <select className="bg-black/20 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-gray-200 focus:ring-2 focus:ring-pink-500 outline-none appearance-none" value={filtros.categoria} onChange={e => setFiltros({...filtros, categoria: e.target.value, pagina: 1})}>
              <option value="todas" className="bg-[#1e1b4b]">Todas as Categorias</option>
              {todasCategorias.map(c => <option key={c.id} value={c.id} className="bg-[#1e1b4b]">{c.icone} {c.nome}</option>)}
            </select>
          </div>
        </div>
      </Card>

      <Card noPadding className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-xs uppercase tracking-wider text-gray-400">
                <th className="p-4 font-medium">Data</th>
                <th className="p-4 font-medium">Perfil</th>
                <th className="p-4 font-medium">Descrição</th>
                <th className="p-4 font-medium">Categoria</th>
                <th className="p-4 font-medium text-right">Valor</th>
                <th className="p-4 font-medium text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transacoesPagina.length > 0 ? transacoesPagina.map(t => {
                const cat = todasCategorias.find(c => c.id === t.categoria) || { icone: '📦', nome: 'Outros' };
                return (
                  <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 whitespace-nowrap text-sm text-gray-300">{new Date(t.data).toLocaleDateString('pt-BR')}</td>
                    <td className="p-4 whitespace-nowrap"><Badge perfil={t.perfil} /></td>
                    <td className="p-4 text-sm font-medium text-white">{t.descricao} {t.recorrente && <span className="text-xs text-pink-400 ml-2 border border-pink-500/30 rounded px-1">Recorrente</span>}</td>
                    <td className="p-4 whitespace-nowrap text-sm text-gray-400 flex items-center gap-2"><span className="text-lg">{cat.icone}</span> {cat.nome}</td>
                    <td className="p-4 whitespace-nowrap text-right"><ValorDisplay valor={t.valor} tipo={t.tipo} /></td>
                    <td className="p-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-3">
                        <button onClick={() => setEditModal(t)} className="text-gray-400 hover:text-blue-400 transition-colors"><Edit size={16}/></button>
                        <button onClick={() => handleDelete(t.id)} className="text-gray-400 hover:text-rose-400 transition-colors"><Trash2 size={16}/></button>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-400">Nenhum registro encontrado para estes filtros.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Footer com Totais e Paginação */}
        <div className="p-4 bg-black/20 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex gap-4 text-sm">
            <span className="text-gray-400">Receitas: <span className="text-emerald-400 font-semibold">{formatarMoeda(totals.receitas)}</span></span>
            <span className="text-gray-400">Despesas: <span className="text-rose-400 font-semibold">{formatarMoeda(totals.despesas)}</span></span>
            <span className="text-gray-400">Saldo: <span className={`font-semibold ${totals.saldo >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{formatarMoeda(totals.saldo)}</span></span>
          </div>
          {totalPaginas > 1 && (
            <div className="flex gap-1">
              <button disabled={pagina === 1} onClick={() => setPagina(p => p - 1)} className="px-3 py-1 rounded bg-white/5 text-gray-300 disabled:opacity-50 hover:bg-white/10 text-sm">Ant</button>
              <span className="px-3 py-1 text-sm text-gray-400">{pagina} / {totalPaginas}</span>
              <button disabled={pagina === totalPaginas} onClick={() => setPagina(p => p + 1)} className="px-3 py-1 rounded bg-white/5 text-gray-300 disabled:opacity-50 hover:bg-white/10 text-sm">Próx</button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

// 4. RELATÓRIOS
const Relatorios = () => {
  const { state: { transacoes, casal } } = useContext(FinanceContext);
  
  // Dados últimos 6 meses
  const ultimos6Meses = useMemo(() => {
    const dados = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mesStr = d.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
      
      const trMes = transacoes.filter(t => {
        const dt = new Date(t.data);
        return dt.getMonth() === d.getMonth() && dt.getFullYear() === d.getFullYear();
      });
      
      dados.push({
        name: mesStr,
        Receitas: trMes.filter(t => t.tipo === 'receita').reduce((a, b) => a + b.valor, 0),
        Despesas: trMes.filter(t => t.tipo === 'despesa').reduce((a, b) => a + b.valor, 0),
        'Saldo A': trMes.filter(t => t.perfil === 'A' && t.tipo === 'receita').reduce((a,b)=>a+b.valor,0) - trMes.filter(t => t.perfil === 'A' && t.tipo === 'despesa').reduce((a,b)=>a+b.valor,0),
        'Saldo B': trMes.filter(t => t.perfil === 'B' && t.tipo === 'receita').reduce((a,b)=>a+b.valor,0) - trMes.filter(t => t.perfil === 'B' && t.tipo === 'despesa').reduce((a,b)=>a+b.valor,0),
      });
    }
    return dados;
  }, [transacoes]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-display font-semibold mb-6 text-pink-200">Receitas vs Despesas (6 meses)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ultimos6Meses} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v/1000}k`} />
                <Tooltip cursor={{fill: '#ffffff05'}} contentStyle={{ backgroundColor: '#1e1b4b', borderColor: '#f472b6', borderRadius: '8px', color: '#fff' }} formatter={(val) => formatarMoeda(val)} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-display font-semibold mb-6 text-pink-200">Evolução de Saldos (6 meses)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ultimos6Meses} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v/1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: '#1e1b4b', borderColor: '#f472b6', borderRadius: '8px', color: '#fff' }} formatter={(val) => formatarMoeda(val)} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" name={`Saldo ${casal?.nomeA}`} dataKey="Saldo A" stroke={CORES.A} strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                <Line type="monotone" name={`Saldo ${casal?.nomeB}`} dataKey="Saldo B" stroke={CORES.B} strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

// 5. METAS
const Metas = () => {
  const { state: { metas }, dispatch, showToast } = useContext(FinanceContext);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAporte, setModalAporte] = useState(null); // id da meta
  const [valorAporte, setValorAporte] = useState('');
  
  const [form, setForm] = useState({ nome: '', emoji: '✈️', valorAlvo: '', valorAtual: 0, prazo: '', responsavel: 'conjunto', cor: '#f472b6' });

  const handleSalvarMeta = (e) => {
    e.preventDefault();
    const payload = { ...form, id: generateId(), valorAlvo: parseFloat(form.valorAlvo), concluida: false };
    dispatch({ type: 'ADD_META', payload });
    setModalOpen(false);
    setForm({ nome: '', emoji: '✈️', valorAlvo: '', valorAtual: 0, prazo: '', responsavel: 'conjunto', cor: '#f472b6' });
    showToast('Nova meta criada com sucesso! 🎯');
  };

  const handleAporte = (e) => {
    e.preventDefault();
    const meta = metas.find(m => m.id === modalAporte);
    if (meta) {
      const novoValor = meta.valorAtual + parseFloat(valorAporte);
      dispatch({ type: 'UPDATE_META', payload: { ...meta, valorAtual: novoValor, concluida: novoValor >= meta.valorAlvo } });
      showToast('Aporte registrado! Vocês estão mais perto do sonho! ✨');
      // Opcional: registrar uma despesa na conta que saiu o dinheiro. (omitido para focar na meta em si)
    }
    setModalAporte(null);
    setValorAporte('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Nossas Metas</h2>
          <p className="text-gray-400 text-sm mt-1">Sonhem juntos e acompanhem o progresso.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 bg-pink-600 hover:bg-pink-500 text-white px-4 py-2 rounded-xl transition-colors shadow-lg shadow-pink-500/20 font-medium">
          <PlusCircle size={18} /> Nova Meta
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {metas.map(meta => {
          const percentual = Math.min(100, Math.round((meta.valorAtual / meta.valorAlvo) * 100));
          const diasRestantes = Math.ceil((new Date(meta.prazo) - new Date()) / (1000 * 60 * 60 * 24));
          
          return (
            <Card key={meta.id} className="relative overflow-hidden group">
              {meta.concluida && <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-xl z-10">Concluída 🎉</div>}
              
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-4xl p-2 bg-white/5 rounded-xl">{meta.emoji}</div>
                  <div>
                    <h3 className="text-xl font-display font-bold text-white">{meta.nome}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge perfil={meta.responsavel} />
                      {!meta.concluida && diasRestantes > 0 && <span className="text-xs text-gray-400 flex items-center gap-1"><Calendar size={12}/> faltam {diasRestantes} dias</span>}
                    </div>
                  </div>
                </div>
                <button onClick={() => dispatch({type: 'DELETE_META', payload: meta.id})} className="text-gray-500 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16}/></button>
              </div>

              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-300">Progresso</span>
                <span className="font-bold" style={{color: meta.cor}}>{percentual}%</span>
              </div>
              <div className="w-full bg-black/30 rounded-full h-3 mb-4 overflow-hidden border border-white/5 relative">
                <div className="h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden" style={{ width: `${percentual}%`, backgroundColor: meta.cor }}>
                  <div className="absolute top-0 left-0 w-full h-full bg-white/20 animate-pulse"></div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-white/10">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider">Acumulado / Alvo</p>
                  <p className="font-semibold text-white mt-0.5">{formatarMoeda(meta.valorAtual)} <span className="text-gray-500 font-normal">/ {formatarMoeda(meta.valorAlvo)}</span></p>
                </div>
                {!meta.concluida && (
                  <button onClick={() => setModalAporte(meta.id)} className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 border border-white/5">
                    <PlusCircle size={14}/> Aportar
                  </button>
                )}
              </div>
            </Card>
          );
        })}
        {metas.length === 0 && <div className="col-span-full"><EmptyState text="Nenhuma meta cadastrada. Qual o próximo sonho de vocês?" icone={Target} /></div>}
      </div>

      {/* Modal Nova Meta */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} titulo="Criar Nova Meta">
        <form onSubmit={handleSalvarMeta} className="space-y-4">
          <div className="flex gap-4">
            <div className="w-20">
              <label className="block text-sm text-gray-400 mb-1">Ícone</label>
              <input type="text" className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-center text-xl" value={form.emoji} onChange={e => setForm({...form, emoji: e.target.value})} maxLength={2} />
            </div>
            <div className="flex-1">
              <label className="block text-sm text-gray-400 mb-1">Nome da Meta</label>
              <input type="text" required className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white focus:ring-1 focus:ring-pink-500" placeholder="Ex: Viagem para Europa" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Valor Alvo (R$)</label>
              <input type="number" step="0.01" required className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white" value={form.valorAlvo} onChange={e => setForm({...form, valorAlvo: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Prazo</label>
              <input type="date" required className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white [color-scheme:dark]" value={form.prazo} onChange={e => setForm({...form, prazo: e.target.value})} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Responsável</label>
              <select className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white" value={form.responsavel} onChange={e => setForm({...form, responsavel: e.target.value})}>
                <option value="conjunto" className="bg-[#1e1b4b]">Casal</option>
                <option value="A" className="bg-[#1e1b4b]">Pessoa A</option>
                <option value="B" className="bg-[#1e1b4b]">Pessoa B</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Cor Tema</label>
              <input type="color" className="w-full h-11 bg-black/20 border border-white/10 rounded-lg cursor-pointer" value={form.cor} onChange={e => setForm({...form, cor: e.target.value})} />
            </div>
          </div>
          <button type="submit" className="w-full bg-pink-600 hover:bg-pink-500 text-white font-bold py-3 px-4 rounded-lg mt-4 transition-colors">Salvar Meta</button>
        </form>
      </Modal>

      {/* Modal Aporte */}
      <Modal isOpen={!!modalAporte} onClose={() => setModalAporte(null)} titulo="Adicionar Valor">
        <form onSubmit={handleAporte} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Valor a adicionar (R$)</label>
            <input type="number" step="0.01" required autoFocus className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white text-lg font-medium" placeholder="0.00" value={valorAporte} onChange={e => setValorAporte(e.target.value)} />
          </div>
          <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-lg transition-colors">Confirmar Aporte</button>
        </form>
      </Modal>
    </div>
  );
};

// 6. CONTAS E CARTÕES (Simplificado)
const Contas = () => {
  const { state: { contas }, dispatch, showToast } = useContext(FinanceContext);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ nome: '', tipo: 'corrente', proprietario: 'conjunto', saldoInicial: '', cor: '#8b5cf6' });

  const handleSalvar = (e) => {
    e.preventDefault();
    dispatch({ type: 'ADD_CONTA', payload: { ...form, id: generateId(), saldoInicial: parseFloat(form.saldoInicial) || 0 } });
    setModalOpen(false);
    setForm({ nome: '', tipo: 'corrente', proprietario: 'conjunto', saldoInicial: '', cor: '#8b5cf6' });
    showToast('Conta cadastrada!');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-display font-bold text-white">Contas Bancárias</h2>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl transition-colors font-medium">
          <PlusCircle size={18} /> Nova Conta
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {contas.map(conta => (
          <Card key={conta.id} className="relative overflow-hidden" style={{ borderTop: `4px solid ${conta.cor}` }}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-white">{conta.nome}</h3>
                <p className="text-xs text-gray-400 uppercase">{conta.tipo}</p>
              </div>
              <button onClick={() => { if(window.confirm('Excluir conta?')) dispatch({type: 'DELETE_CONTA', payload: conta.id})}} className="text-gray-500 hover:text-rose-400"><Trash2 size={16}/></button>
            </div>
            <Badge perfil={conta.proprietario} />
            <div className="mt-4 pt-4 border-t border-white/5">
              <p className="text-sm text-gray-400">Saldo Atual (Base)</p>
              <p className="text-xl font-bold mt-1" style={{ color: conta.cor }}>{formatarMoeda(conta.saldoInicial)}</p>
            </div>
          </Card>
        ))}
        {contas.length === 0 && <div className="col-span-full"><EmptyState text="Nenhuma conta cadastrada." icone={Wallet} /></div>}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} titulo="Nova Conta">
        <form onSubmit={handleSalvar} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Nome da Conta (Ex: Nubank, Caixa)</label>
            <input type="text" required className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Tipo</label>
              <select className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white" value={form.tipo} onChange={e => setForm({...form, tipo: e.target.value})}>
                <option value="corrente" className="bg-[#1e1b4b]">Corrente</option>
                <option value="poupanca" className="bg-[#1e1b4b]">Poupança</option>
                <option value="investimento" className="bg-[#1e1b4b]">Investimento</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Proprietário</label>
              <select className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white" value={form.proprietario} onChange={e => setForm({...form, proprietario: e.target.value})}>
                <option value="conjunto" className="bg-[#1e1b4b]">Conjunto</option>
                <option value="A" className="bg-[#1e1b4b]">Pessoa A</option>
                <option value="B" className="bg-[#1e1b4b]">Pessoa B</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Saldo Base (R$)</label>
              <input type="number" step="0.01" className="w-full bg-black/20 border border-white/10 rounded-lg p-2.5 text-white" value={form.saldoInicial} onChange={e => setForm({...form, saldoInicial: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Cor</label>
              <input type="color" className="w-full h-11 bg-black/20 border border-white/10 rounded-lg cursor-pointer" value={form.cor} onChange={e => setForm({...form, cor: e.target.value})} />
            </div>
          </div>
          <button type="submit" className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-4 rounded-lg mt-4">Salvar Conta</button>
        </form>
      </Modal>
    </div>
  );
};

// 7. CONFIGURAÇÕES
const Configuracoes = () => {
  const { state, dispatch, showToast } = useContext(FinanceContext);
  
  const exportarDados = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "financas_casal.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    showToast('Dados exportados com sucesso!');
  };

  const importarDados = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target.result);
        if (json.casal && json.transacoes) {
          dispatch({ type: 'IMPORT_DATA', payload: json });
          showToast('Dados importados com sucesso! Bem-vindos de volta.');
        } else {
          showToast('Arquivo JSON inválido.', 'erro');
        }
      } catch (err) {
        showToast('Erro ao ler arquivo.', 'erro');
      }
    };
    reader.readAsText(file);
  };

  const limparDados = () => {
    if (window.confirm('CUIDADO: Isso apagará TODOS os lançamentos, metas e contas. O perfil será mantido. Deseja continuar?')) {
      if (window.confirm('Tem certeza ABSOLUTA? Esta ação não pode ser desfeita.')) {
        dispatch({ type: 'CLEAR_DATA' });
        showToast('Todos os dados foram apagados.', 'erro');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <h2 className="text-2xl font-display font-bold text-white mb-6">Configurações</h2>
      
      <Card>
        <h3 className="text-lg font-semibold mb-4 text-pink-300 flex items-center gap-2"><Users size={20}/> Perfil do Casal</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="p-4 bg-black/20 rounded-xl border border-white/5">
            <p className="text-sm text-gray-400 mb-1">Parceiro(a) A</p>
            <p className="font-medium text-lg text-blue-300">{state.casal.avatarA} {state.casal.nomeA}</p>
          </div>
          <div className="p-4 bg-black/20 rounded-xl border border-white/5">
            <p className="text-sm text-gray-400 mb-1">Parceiro(a) B</p>
            <p className="font-medium text-lg text-pink-300">{state.casal.avatarB} {state.casal.nomeB}</p>
          </div>
        </div>
        <p className="text-sm text-gray-500 italic">Para editar o nome do casal, limpe os dados ou exporte/importe editado (em breve interface de edição completa).</p>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold mb-4 text-pink-300 flex items-center gap-2"><Settings size={20}/> Gerenciamento de Dados</h3>
        <div className="space-y-4">
          <p className="text-sm text-gray-300">Faça backup dos seus dados frequentemente. Como o app não possui backend, tudo fica salvo apenas no seu navegador.</p>
          <div className="flex flex-wrap gap-4">
            <button onClick={exportarDados} className="flex items-center gap-2 bg-blue-600/20 text-blue-400 border border-blue-600/50 hover:bg-blue-600/30 px-4 py-2 rounded-xl transition-colors">
              <Download size={18} /> Exportar Backup (JSON)
            </button>
            <label className="flex items-center gap-2 bg-emerald-600/20 text-emerald-400 border border-emerald-600/50 hover:bg-emerald-600/30 px-4 py-2 rounded-xl transition-colors cursor-pointer">
              <Upload size={18} /> Importar Backup
              <input type="file" accept=".json" className="hidden" onChange={importarDados} />
            </label>
          </div>
          <div className="pt-6 mt-6 border-t border-white/5">
            <button onClick={limparDados} className="flex items-center gap-2 bg-rose-600/20 text-rose-400 border border-rose-600/50 hover:bg-rose-600/40 px-4 py-2 rounded-xl transition-colors">
              <AlertCircle size={18} /> Limpar Todos os Lançamentos
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
};

// --- LAYOUT PRINCIPAL ---
const Layout = () => {
  const { state: { casal, transacoes }, filtroData, setFiltroData } = useContext(FinanceContext);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  if (!casal) return <Onboarding />;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'nova-transacao', label: 'Lançar', icon: PlusCircle },
    { id: 'extrato', label: 'Extrato', icon: ListIcon },
    { id: 'relatorios', label: 'Relatórios', icon: PieChart },
    { id: 'metas', label: 'Metas', icon: Target },
    { id: 'contas', label: 'Contas', icon: Wallet },
    { id: 'configuracoes', label: 'Configurações', icon: Settings },
  ];

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'nova-transacao': return <NovaTransacao onSaved={() => setActiveTab('extrato')} />;
      case 'extrato': return <Extrato />;
      case 'relatorios': return <Relatorios />;
      case 'metas': return <Metas />;
      case 'contas': return <Contas />;
      case 'configuracoes': return <Configuracoes />;
      default: return <Dashboard />;
    }
  };

  const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  
  // Cálculo rápido saldo total para o Header
  const saldoGeral = transacoes.filter(t => t.tipo === 'receita').reduce((a,b)=>a+b.valor,0) - transacoes.filter(t => t.tipo === 'despesa').reduce((a,b)=>a+b.valor,0);

  return (
    <div className="flex h-screen bg-[#0f0f1a] overflow-hidden selection:bg-pink-500/30">
      {/* Sidebar Mobile Overlay */}
      {menuOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm" onClick={() => setMenuOpen(false)} />}
      
      {/* Sidebar */}
      <aside className={`fixed lg:static top-0 left-0 h-full w-64 glass-panel border-r border-white/5 z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${menuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 flex items-center gap-3 border-b border-white/5">
          <div className="bg-gradient-to-br from-pink-500 to-purple-600 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-pink-500/20">
            <Heart size={20} className="text-white" fill="currentColor" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300">{casal.nomeCasal}</h1>
            <p className="text-xs text-pink-400 font-medium tracking-wide">Finanças a Dois</p>
          </div>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button key={item.id} onClick={() => { setActiveTab(item.id); setMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-sm font-medium ${isActive ? 'bg-gradient-to-r from-pink-600/20 to-purple-600/10 text-pink-300 border border-pink-500/20 shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                <Icon size={18} className={isActive ? 'text-pink-400' : 'text-gray-500'} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Background Effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-600/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen -z-10"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen -z-10"></div>

        {/* Header */}
        <header className="glass-panel border-b border-white/5 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setMenuOpen(true)} className="lg:hidden text-gray-400 hover:text-white"><Menu size={24} /></button>
            <div className="hidden sm:block">
              <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-0.5">Patrimônio Atual</p>
              <p className={`text-xl font-bold ${saldoGeral >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{formatarMoeda(saldoGeral)}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center bg-black/30 border border-white/10 rounded-lg p-1">
              <button onClick={() => setFiltroData(prev => ({...prev, mes: prev.mes === 0 ? 11 : prev.mes - 1, ano: prev.mes === 0 ? prev.ano - 1 : prev.ano}))} className="px-2 py-1 text-gray-400 hover:text-white transition-colors">&lt;</button>
              <span className="text-sm font-medium text-white min-w-[100px] text-center">{meses[filtroData.mes]} {filtroData.ano}</span>
              <button onClick={() => setFiltroData(prev => ({...prev, mes: prev.mes === 11 ? 0 : prev.mes + 1, ano: prev.mes === 11 ? prev.ano + 1 : prev.ano}))} className="px-2 py-1 text-gray-400 hover:text-white transition-colors">&gt;</button>
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto pb-20">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

// --- APP ROOT ---
const App = () => (
  <>
    <GlobalStyles />
    <FinanceProvider>
      <Layout />
    </FinanceProvider>
  </>
);

export default App;
