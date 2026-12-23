import type { Mensagem } from '../types';

/** Mostra como o servidor chegou em cada resposta, da mais nova para a mais antiga. */
export default function Bastidores({ mensagens }: { mensagens: Mensagem[] }) {
  const passos = mensagens
    .map((mensagem, i) => ({ resposta: mensagem, pergunta: mensagens[i - 1]?.text }))
    .filter(({ resposta }) => resposta.from === 'bot')
    .reverse();

  return (
    <aside className="bastidores">
      <h2>Por que ele respondeu isso</h2>
      <p>O atendente não usa inteligência artificial. Ele compara a frase com palavras cadastradas no banco.</p>
      <ol>
        {passos.map(({ resposta, pergunta }) => (
          <li key={resposta.id}>
            {pergunta && <p className="recebido">{destacar(pergunta, resposta.matched)}</p>}
            <p className="regra">{resposta.rule}</p>
          </li>
        ))}
      </ol>
    </aside>
  );
}

const simplificar = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Marca na frase as palavras que ativaram a regra. */
function destacar(frase: string, palavras: string[]) {
  const marcadas = palavras.flatMap((palavra) => simplificar(palavra).split(' '));
  return frase.split(/(\s+)/).map((parte, i) =>
    marcadas.includes(simplificar(parte).replace(/[^a-z0-9]/g, '')) ? <mark key={i}>{parte}</mark> : parte,
  );
}
