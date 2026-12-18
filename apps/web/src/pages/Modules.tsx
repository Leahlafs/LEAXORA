import { Field } from '../workshops/Field';
import { useState } from 'react';
import { workshops } from '../../../../packages/content/workshops';
import { useWorkshops } from '../workshops/WorkshopProvider';
import { WorkshopBackup } from '../workshops/WorkshopBackup';
export default function Modules() {
  const [query, setQuery] = useState(''); const [group, setGroup] = useState('');
  const { state } = useWorkshops();
  const filtered = workshops.filter((w) => (!group || w.group === group) && `${w.title} ${w.objective}`.toLowerCase().includes(query.toLowerCase()));
  return <><section className="course-intro"><p className="eyebrow">APRENDER · EXPERIMENTAR · DOCUMENTAR</p><h2>Un espacio para cada paso</h2><p>20 talleres y herramientas locales complementan Syntax, Forge y DNA. Cada taller indica su alcance. Abrirlo o completar un cuaderno no acredita dominio ni concede XP.</p></section><div className="workshop-filters"><Field label={<>Buscar módulos</>}><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></Field><Field label={<>Área</>}><select value={group} onChange={(e) => setGroup(e.target.value)}><option value="">Todas las áreas</option>{[...new Set(workshops.map((w) => w.group))].map((g) => <option key={g}>{g}</option>)}</select></Field></div><p role="status">{filtered.length} módulos</p>{filtered.length === 0 && <p>No hay módulos para este filtro. Prueba otra palabra o área.</p>}<div className="module-grid">{filtered.map((w) => { const entry = state.entries[w.id]; return <article className="module-card" key={w.id}><span className="eyebrow">{w.group}</span><h3><a href={`#/modulo/${w.id}`}>{w.title}</a></h3><p>{w.objective}</p><p className="muted">{entry ? 'Cuaderno iniciado' : 'Disponible para explorar'}{entry?.checked ? ` · Comprobación ${entry.selected === w.correct ? 'correcta' : 'para repasar'}` : ''}</p><a className="button secondary" href={`#/modulo/${w.id}`}>Abrir {w.title.split(' · ')[0]}</a></article>; })}</div><WorkshopBackup /></>;
}
