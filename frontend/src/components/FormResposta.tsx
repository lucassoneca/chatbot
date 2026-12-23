import { useState } from 'react';
import type { DadosResposta, Resposta } from '../types';

interface FormRespostaProps {
  resposta?: Resposta;
  onSalvar: (dados: DadosResposta) => void;
  onCancelar: () => void;
}

export default function FormResposta({ resposta, onSalvar, onCancelar }: FormRespostaProps) {
  const [titulo, setTitulo] = useState(resposta?.title ?? '');
  const [palavras, setPalavras] = useState(resposta?.keywords.join(', ') ?? '');
  const [texto, setTexto] = useState(resposta?.text ?? '');

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const keywords = palavras.split(',').map((palavra) => palavra.trim()).filter(Boolean);
    onSalvar({ title: titulo.trim(), keywords, text: texto.trim() });
  };

  return (
    <form className="form-resposta" onSubmit={enviar}>
      <div className="campo">
        <label htmlFor="titulo">Título</label>
        <input id="titulo" required maxLength={60} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      </div>
      <div className="campo">
        <label htmlFor="palavras">Palavras-chave</label>
        <input id="palavras" required value={palavras} onChange={(e) => setPalavras(e.target.value)} />
        <small>Separe com vírgula. Não precisa repetir com e sem acento.</small>
      </div>
      <div className="campo">
        <label htmlFor="texto">Resposta</label>
        <textarea id="texto" required maxLength={600} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </div>
      <div className="acoes">
        <button className="botao botao-principal">Salvar resposta</button>
        <button type="button" className="botao" onClick={onCancelar}>Cancelar</button>
      </div>
    </form>
  );
}
