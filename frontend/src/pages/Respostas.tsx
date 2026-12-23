import { useCallback, useEffect, useState } from 'react';
import Aviso from '../components/Aviso';
import FormResposta from '../components/FormResposta';
import { ErroApi, mensagemDoErro } from '../services/api';
import { apagarResposta, criarResposta, editarResposta, entrar, listarRespostas } from '../services/chatService';
import type { DadosResposta, Resposta } from '../types';

/** Painel para cadastrar o que o atendente sabe responder. */
export default function Respostas() {
  const [logado, setLogado] = useState(() => localStorage.getItem('token') !== null);
  const [senha, setSenha] = useState('');
  const [respostas, setRespostas] = useState<Resposta[]>([]);
  const [editando, setEditando] = useState<number | 'nova' | null>(null);
  const [erro, setErro] = useState('');

  const sair = () => {
    localStorage.removeItem('token');
    setLogado(false);
  };

  /** Executa uma ação, recarrega a lista e mostra o erro se falhar. */
  const executar = useCallback(async (acao?: () => Promise<unknown>) => {
    setErro('');
    try {
      await acao?.();
      setRespostas(await listarRespostas());
      setEditando(null);
    } catch (e) {
      if (e instanceof ErroApi && e.status === 401) sair();
      setErro(mensagemDoErro(e));
    }
  }, []);

  useEffect(() => {
    if (logado) executar();
  }, [logado, executar]);

  const fazerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    try {
      const { token } = await entrar(senha);
      localStorage.setItem('token', token);
      setSenha('');
      setLogado(true);
    } catch (falha) {
      setErro(mensagemDoErro(falha));
    }
  };

  if (!logado) {
    return (
      <form className="login" onSubmit={fazerLogin}>
        <h1>Painel de respostas</h1>
        <p>Área de quem administra o atendente.</p>
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <input id="senha" type="password" required autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        </div>
        {erro && <Aviso tipo="erro">{erro}</Aviso>}
        <button className="botao botao-principal">Entrar</button>
      </form>
    );
  }

  const salvar = (id: number | 'nova', dados: DadosResposta) =>
    executar(() => (id === 'nova' ? criarResposta(dados) : editarResposta(id, dados)));

  return (
    <div className="painel">
      <div className="painel-topo">
        <h1>O que o atendente sabe responder</h1>
        <div className="acoes">
          <button className="botao botao-principal" onClick={() => setEditando('nova')}>Nova resposta</button>
          <button className="botao" onClick={sair}>Sair</button>
        </div>
      </div>
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      {editando === 'nova' && <FormResposta onSalvar={(dados) => salvar('nova', dados)} onCancelar={() => setEditando(null)} />}
      <ul className="respostas">
        {respostas.map((resposta) => (
          <li key={resposta.id}>
            {editando === resposta.id ? (
              <FormResposta resposta={resposta} onSalvar={(dados) => salvar(resposta.id, dados)} onCancelar={() => setEditando(null)} />
            ) : (
              <>
                <div>
                  <h2>{resposta.title}</h2>
                  <p className="palavras">{resposta.keywords.join(', ')}</p>
                </div>
                <p>{resposta.text}</p>
                <div className="acoes">
                  <button className="botao-texto" onClick={() => setEditando(resposta.id)}>Editar</button>
                  <button
                    className="botao-texto botao-perigo"
                    onClick={() => window.confirm(`Apagar "${resposta.title}"?`) && executar(() => apagarResposta(resposta.id))}
                  >
                    Apagar
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
