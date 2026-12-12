'use client';

import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import { componentTypes, flattenBlocks, initialBlocks, placeBlock, removeBlock, updateBlock, type AppBlock, type BlockKind } from '@/lib/low-code-demo';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import styles from './low-code-demo.module.css';

type DragItem = { kind: BlockKind } | { id: string };
type Notice = string | { text: string; block: AppBlock; parent?: AppBlock };
const themes = ['Forest', 'Plum', 'Ocean'] as const;

export function LowCodeDemo() {
  const { t } = usePortfolioLanguage();
  const [blocks, setBlocks] = useState(initialBlocks);
  const [selectedId, setSelectedId] = useState('site');
  const [theme, setTheme] = useState<(typeof themes)[number]>('Forest');
  const [preview, setPreview] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<Notice>('Drag a component, or click to add it.');
  const [submitted, setSubmitted] = useState(false);
  const [customLabels, setCustomLabels] = useState<Record<string, string>>({});
  const [dragging, setDragging] = useState(false);
  const dragItem = useRef<DragItem | null>(null);
  const sequence = useRef(0);
  const all = flattenBlocks(blocks);
  const selected = all.find(({ block }) => block.id === selectedId);
  const fields = all.filter(({ block }) => block.kind === 'text' || block.kind === 'select');

  // Translate only the sample copy. Labels and free text entered by visitors stay as typed.
  const label = (block: AppBlock) => customLabels[block.id] ?? t(block.label);
  const format = (text: string, values: Record<string, string>) =>
    t(text).replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const notice = typeof message === 'string' ? t(message) : format(message.text, {
    name: label(message.block), parent: message.parent ? label(message.parent) : '',
  });

  function insert(item: DragItem, parentId: string | null, beforeId?: string) {
    const block: AppBlock | undefined = 'id' in item ? all.find(entry => entry.block.id === item.id)?.block : {
      id: `block-${++sequence.current}`, kind: item.kind,
      label: componentTypes.find(type => type.kind === item.kind)!.label,
      required: false, children: [],
    };
    if (!block) return;
    const result = placeBlock(blocks, block, parentId, beforeId);
    if (result.error) { setMessage(result.error); return; }
    setBlocks(result.blocks); setSelectedId(block.id); setSubmitted(false);
    const parent = all.find(entry => entry.block.id === parentId)?.block;
    const text = 'id' in item
      ? (parent ? 'Moved {name} inside {parent}.' : 'Moved {name} on the page.')
      : (parent ? 'Added {name} inside {parent}.' : 'Added {name} on the page.');
    setMessage({ text, block, parent });
  }
  function beginDrag(event: DragEvent, item: DragItem) {
    event.stopPropagation(); dragItem.current = item; setDragging(true);
    event.dataTransfer.effectAllowed = 'id' in item ? 'move' : 'copy';
    event.dataTransfer.setData('text/plain', 'id' in item ? item.id : item.kind);
  }
  function endDrag() { dragItem.current = null; setDragging(false); }
  function drop(event: DragEvent, parentId: string | null, beforeId?: string) {
    event.preventDefault(); event.stopPropagation();
    if (dragItem.current) insert(dragItem.current, parentId, beforeId);
    endDrag();
  }
  function allowDrop(event: DragEvent) { if (dragItem.current) { event.preventDefault(); event.stopPropagation(); } }
  function moveSelected(direction: -1 | 1) {
    if (!selected) return;
    const siblings = selected.parentId ? all.find(entry => entry.block.id === selected.parentId)!.block.children : blocks;
    const index = siblings.findIndex(block => block.id === selectedId);
    if (index + direction < 0 || index + direction >= siblings.length) return;
    insert({ id: selectedId }, selected.parentId, direction === -1 ? siblings[index - 1].id : siblings[index + 2]?.id);
  }
  function reset() {
    setBlocks(initialBlocks); setSelectedId('site'); setTheme('Forest'); setPreview(false);
    setValues({}); setCustomLabels({}); setSubmitted(false); sequence.current = 0; endDrag(); setMessage('Sample page restored.');
  }
  function editLabel(value: string) {
    setCustomLabels({ ...customLabels, [selectedId]: value });
    setSubmitted(false);
  }
  function editRequired(required: boolean) {
    setBlocks(updateBlock(blocks, selectedId, { required }));
    setSubmitted(false);
  }
  function deleteSelected() {
    if (!selected) return;
    const removed = new Set(flattenBlocks([selected.block]).map(({ block }) => block.id));
    setBlocks(removeBlock(blocks, selectedId));
    setValues(Object.fromEntries(Object.entries(values).filter(([id]) => !removed.has(id))));
    setSelectedId(selected.parentId ?? ''); setSubmitted(false); setMessage({ text: 'Removed {name} and its contents.', block: selected.block });
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    setMessage('Sample submitted. Your values stay in this preview.');
  }
  function renderField(block: AppBlock, live: boolean) {
    if (block.kind === 'heading') return <h3 className={styles.appHeading}>{label(block) || t('Untitled heading')}</h3>;
    const id = `sample-${block.id}`;
    return <div className={styles.field}>
      <label htmlFor={id}>{label(block) || t('Untitled field')}{block.required && <span aria-label={t('required')}> *</span>}</label>
      {block.kind === 'text' ? <input id={id} required={live && block.required} readOnly={!live} tabIndex={live ? 0 : -1} value={values[block.id] ?? ''} placeholder={t('Enter a value')} onChange={event => { setValues({ ...values, [block.id]: event.target.value }); setSubmitted(false); }} /> :
        <select id={id} required={live && block.required} disabled={!live} value={values[block.id] ?? ''} onChange={event => { setValues({ ...values, [block.id]: event.target.value }); setSubmitted(false); }}><option value="">{t('Choose an option')}</option>{['Routine', 'Normal', 'Urgent'].map(value => <option key={value} value={value}>{t(value)}</option>)}</select>}
    </div>;
  }
  function renderLive(list: AppBlock[]) {
    return list.map(block => block.kind === 'group' ? <fieldset key={block.id} className={styles.appGroup}><legend>{label(block) || t('Untitled group')}</legend>{renderLive(block.children)}</fieldset> : <div key={block.id}>{renderField(block, true)}</div>);
  }
  function renderEditor(list: AppBlock[], parentId: string | null = null) {
    return list.map(block => <div key={block.id} className={`${styles.block} ${selectedId === block.id ? styles.selected : ''}`} data-block-id={block.id} onDragOver={allowDrop} onDrop={event => drop(event, parentId, block.id)}>
      <div className={styles.blockBar}>
        <button type="button" className={styles.dragHandle} draggable onDragStart={event => beginDrag(event, { id: block.id })} onDragEnd={endDrag} onClick={() => setSelectedId(block.id)} aria-label={format('Move {name}', { name: label(block) })}>⠿</button>
        <button type="button" className={styles.selectBlock} aria-pressed={selectedId === block.id} onClick={() => setSelectedId(block.id)}>{block.kind === 'group' ? label(block) || t('Untitled group') : t(componentTypes.find(type => type.kind === block.kind)!.label)}<span>{block.kind === 'group' ? format('{count} items', { count: String(block.children.length) }) : t('Edit')}</span></button>
      </div>
      {block.kind === 'group' ? <div className={styles.groupBody} onDragOver={allowDrop} onDrop={event => drop(event, block.id)}>{renderEditor(block.children, block.id)}<div className={styles.dropHint} data-testid={`drop-${block.id}`}>{format('Drop inside {name}', { name: label(block) || t('this group') })}</div></div> : <div className={styles.sampleField} onClick={() => setSelectedId(block.id)}>{renderField(block, false)}</div>}
    </div>);
  }
  const siblingList = selected?.parentId ? all.find(entry => entry.block.id === selected.parentId)!.block.children : blocks;
  const selectedIndex = siblingList.findIndex(block => block.id === selectedId);

  return <div className={styles.demo} data-case-demo="low-code">
    <div className={styles.toolbar}><div className={styles.mode} role="group" aria-label={t('Builder mode')}><button type="button" aria-pressed={!preview} onClick={() => setPreview(false)}>{t('Build')}</button><button type="button" aria-pressed={preview} onClick={() => { setPreview(true); endDrag(); setMessage('Try the app you just assembled.'); }}>{t('Try your app')}</button></div>
      <div className={styles.themes} role="group" aria-label={t('App theme')}>{themes.map(item => <button key={item} type="button" data-color={item} aria-label={format('{name} theme', { name: t(item) })} aria-pressed={theme === item} onClick={() => setTheme(item)}><i />{t(item)}</button>)}</div><button type="button" className={styles.reset} onClick={reset}>{t('Reset')}</button></div>
    <div className={styles.workspace}>
      <aside className={styles.palette}><p className={styles.eyebrow}>{t('Components')}</p><p className={styles.hint}>{t('Drag in, or click to add.')}</p><div className={styles.componentList}>{componentTypes.map(type => <button type="button" key={type.kind} draggable={!preview} disabled={preview} onDragStart={event => beginDrag(event, { kind: type.kind })} onDragEnd={endDrag} onClick={() => insert({ kind: type.kind }, selected?.block.kind === 'group' ? selectedId : null)} aria-label={format('Add {name}', { name: t(type.label) })}><span>{type.symbol}</span>{t(type.label)}<b>+</b></button>)}</div><p className={styles.hint}>{t('Field groups hold other components. Select a group to add inside it.')}</p></aside>
      <div className={styles.canvas} data-theme={theme} data-dragging={dragging}>
        <div className={styles.canvasHeader}><span>{t('Component notes')}</span><span>{t(preview ? 'Your app' : 'Live canvas')}</span></div>
        <div className={styles.canvasBody}>
          {preview ? <form className={styles.appForm} onSubmit={submit}>{renderLive(blocks)}<button type="submit" className={styles.submit}>{t('Submit sample')}</button></form> : <div className={styles.editor}>{renderEditor(blocks)}<div className={styles.pageDrop} data-testid="drop-page" onDragOver={allowDrop} onDrop={event => drop(event, null)}>{t('+ Drop a component on the page')}</div></div>}
        </div>
      </div>
      <aside className={styles.inspector}>
        <p className={styles.eyebrow}>{t(preview ? 'Try it out' : 'Properties')}</p>
        {preview ? <><h3>{t('A page of your own.')}</h3><p className={styles.hint}>{t('Fill the fields and submit a sample. Switch themes without losing your inputs.')}</p>{submitted && <dl className={styles.receipt} aria-label={t('Submitted sample')}>{fields.map(({ block }) => {
            const value = values[block.id];
            return <div key={block.id}><dt>{label(block)}</dt><dd>{!value ? t('Not provided') : block.kind === 'select' ? t(value) : value}</dd></div>;
          })}</dl>}</> : selected ? <>
          <label className={styles.property}>{t('Label')}<input maxLength={48} value={label(selected.block)} onChange={event => editLabel(event.target.value)} /></label>
          {(selected.block.kind === 'text' || selected.block.kind === 'select') && <label className={styles.required}><input type="checkbox" checked={selected.block.required} onChange={event => editRequired(event.target.checked)} />{t('Required field')}</label>}
          <label className={styles.property}>{t('Place inside')}<select value={selected.parentId ?? ''} onChange={event => insert({ id: selectedId }, event.target.value || null)}><option value="">{t('Page root')}</option>{all.filter(({ block }) => block.kind === 'group' && !flattenBlocks([selected.block]).some(item => item.block.id === block.id)).map(({ block, depth }) => <option key={block.id} value={block.id}>{'— '.repeat(depth)}{label(block) || t('Untitled group')}</option>)}</select></label>
          <div className={styles.reorder}><button type="button" disabled={selectedIndex <= 0} onClick={() => moveSelected(-1)}>{t('Move up ↑')}</button><button type="button" disabled={selectedIndex < 0 || selectedIndex === siblingList.length - 1} onClick={() => moveSelected(1)}>{t('Move down ↓')}</button></div>
          <button type="button" className={styles.remove} onClick={deleteSelected}>{t('Remove component')}</button><p className={styles.hint}>{t('Drag onto a component to place before it. Use “Place inside” to change its parent without dragging.')}</p>
        </> : <p className={styles.hint}>{t('Select a component on the canvas to change its properties.')}</p>}
      </aside>
    </div>
    <div className={styles.status}><span role="status">{notice}</span><span>{format('{count}/10 components', { count: String(all.length) })}</span></div>
    <p className={styles.disclosure}>{t('Interactive reconstruction · Sample components and local data.')}</p>
  </div>;
}
