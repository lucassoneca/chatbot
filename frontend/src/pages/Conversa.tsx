import { useEffect, useRef, useState } from 'react';
import Aviso from '../components/Aviso';
import Bastidores from '../components/Bastidores';
import { mensagemDoErro } from '../services/api';
import { buscarConversa, comecarConversa, enviarMensagem } from '../services/chatService';
import type { Conversa as ConversaTipo, Mensagem } from '../types';

const CHAVE = 'conversa_id';

/** Continua a conversa aberta nesta aba. Se ela não existir mais, começa outra. */
async function abrirConversa(): Promise<ConversaTipo> {
  const id = sessionStorage.getItem(CHAVE);
  if (id) {
    try {
      return await buscarConversa(id);
    } catch {
      sessionStorage.removeItem(CHAVE);
    }
  }
  const nova = await comecarConversa();
  sessionStorage.setItem(CHAVE, nova.id);
  return nova;
}

export default function Conversa() {
  const [id, setId] = useState('');
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const lista = useRef<HTMLDivElement>(null);

  const mostrar = (conversa: ConversaTipo) => {
    setId(conversa.id);
    setMensagens(conversa.messages);
  };

  useEffect(() => {
    let atual = true;
    abrirConversa()
      .then((conversa) => atual && mostrar(conversa))
      .catch((e) => atual && setErro(mensagemDoErro(e)));
    return () => {
      atual = false;
    };
  }, []);

  // Acompanha a última mensagem, sem rolar a página inteira
  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight });
  }, [mensagens]);

  const enviar = async (mensagem: string) => {
    if (!mensagem.trim() || enviando) return;
    setErro('');
    setEnviando(true);
    try {
      const novas = await enviarMensagem(id, mensagem);
      setMensagens((atuais) => [...atuais, ...novas]);
      setTexto('');
    } catch (e) {
      setErro(mensagemDoErro(e));
    } finally {
      setEnviando(false);
    }
  };

  const recomecar = async () => {
    sessionStorage.removeItem(CHAVE);
    setErro('');
    try {
      mostrar(await abrirConversa());
    } catch (e) {
      setErro(mensagemDoErro(e));
    }
  };

  const opcoes = mensagens.at(-1)?.options ?? [];

  return (
    <div className="conversa">
      <section className="janela" aria-label="Conversa">
        <div className="janela-topo">
          <h1>Atendente virtual</h1>
          <button className="botao-texto" onClick={recomecar}>Recomeçar</button>
        </div>

        <div className="mensagens" ref={lista} role="log" tabIndex={0} aria-label="Mensagens">
          {mensagens.length === 0 && !erro && <p>Abrindo a conversa…</p>}
          {mensagens.map((mensagem) => (
            <p key={mensagem.id} className={`mensagem de-${mensagem.from}`}>
              <span className="so-leitor">{mensagem.from === 'bot' ? 'Atendente: ' : 'Você: '}</span>
              {mensagem.text}
            </p>
          ))}
        </div>

        <div className="envio">
          {erro && <Aviso tipo="erro">{erro}</Aviso>}
          <div className="opcoes">
            {opcoes.map((opcao) => (
              <button key={opcao} disabled={enviando} onClick={() => enviar(opcao)}>{opcao}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
            <div className="campo">
              <label htmlFor="mensagem" className="so-leitor">Sua mensagem</label>
              <input id="mensagem" autoComplete="off" maxLength={300} placeholder="Escreva sua dúvida" value={texto} onChange={(e) => setTexto(e.target.value)} />
            </div>
            <button className="botao botao-principal" disabled={!id || enviando}>Enviar</button>
          </form>
        </div>
      </section>
      <Bastidores mensagens={mensagens} />
    </div>
  );
}
