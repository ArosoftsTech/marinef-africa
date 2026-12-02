/**
 * ReportBlockEditor — Éditeur de contenu par blocs (style Notion/Gutenberg)
 * Fix : type="button" sur TOUS les boutons pour éviter la soumission intempestive du <form> parent.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import {
  Type, Heading1, Heading2, Heading3, Heading4,
  List, Quote, Table, Image as ImageIcon, Video, Music,
  Columns2, Square, Minus, Trash2, Copy, GripVertical,
  ChevronUp, ChevronDown, Layers, Smartphone, Monitor,
  Save, Clock, Send, Plus, X, Bold, Italic,
  AlignLeft, AlignCenter, AlignRight, Palette,
  MousePointer, PenLine, Upload, Loader2, Link as LinkIcon,
} from 'lucide-react';
import { uploadToSupabase } from '../../lib/upload';
import DOMPurify from 'dompurify';

// ─────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────
type BlockType =
  | 'paragraph' | 'h1' | 'h2' | 'h3' | 'h4'
  | 'ul' | 'ol' | 'quote' | 'table'
  | 'image' | 'video' | 'audio'
  | 'columns' | 'button' | 'separator';

interface BlockStyle {
  color?: string;
  background?: string;
  fontSize?: 'sm' | 'base' | 'lg' | 'xl';
  align?: 'left' | 'center' | 'right';
  bold?: boolean;
  italic?: boolean;
}

interface Block {
  id: string;
  type: BlockType;
  content: string;
  col2?: string;
  style?: BlockStyle;
  url?: string;
  alt?: string;
}

type PreviewMode = 'desktop' | 'mobile' | null;

// ─────────────────────────────────────────────────────────
// CONSTANTES MENU BLOCS
// ─────────────────────────────────────────────────────────
const BLOCK_MENU: { type: BlockType; label: string; icon: any; group: string; desc: string }[] = [
  { type: 'paragraph', label: 'Paragraphe', icon: Type, group: 'Texte', desc: 'Bloc de texte basique' },
  { type: 'h1', label: 'Titre H1', icon: Heading1, group: 'Texte', desc: 'Grand titre principal' },
  { type: 'h2', label: 'Titre H2', icon: Heading2, group: 'Texte', desc: 'Titre de section' },
  { type: 'h3', label: 'Titre H3', icon: Heading3, group: 'Texte', desc: 'Sous-titre' },
  { type: 'h4', label: 'Titre H4', icon: Heading4, group: 'Texte', desc: 'Titre niveau 4' },
  { type: 'ul', label: 'Liste à puces', icon: List, group: 'Texte', desc: 'Liste non ordonnée' },
  { type: 'ol', label: 'Liste numérotée', icon: List, group: 'Texte', desc: 'Liste ordonnée' },
  { type: 'quote', label: 'Citation', icon: Quote, group: 'Texte', desc: 'Bloc de citation' },
  { type: 'table', label: 'Tableau', icon: Table, group: 'Texte', desc: 'Données tabulaires' },
  { type: 'image', label: 'Image', icon: ImageIcon, group: 'Médias', desc: 'Image depuis URL' },
  { type: 'video', label: 'Vidéo', icon: Video, group: 'Médias', desc: 'Vidéo YouTube/Vimeo' },
  { type: 'audio', label: 'Audio', icon: Music, group: 'Médias', desc: 'Fichier audio' },
  { type: 'columns', label: '2 Colonnes', icon: Columns2, group: 'Mise en page', desc: 'Disposition en 2 colonnes' },
  { type: 'button', label: 'Bouton', icon: Square, group: 'Mise en page', desc: 'Bouton d\'action' },
  { type: 'separator', label: 'Séparateur', icon: Minus, group: 'Mise en page', desc: 'Ligne de séparation' },
];

function genId() {
  return Math.random().toString(36).slice(2, 10);
}

function defaultContent(type: BlockType): string {
  switch (type) {
    case 'paragraph': return '';
    case 'h1': return 'Grand Titre';
    case 'h2': return 'Titre de Section';
    case 'h3': return 'Sous-titre';
    case 'h4': return 'Titre Niveau 4';
    case 'ul': return '- Élément 1\n- Élément 2\n- Élément 3';
    case 'ol': return '1. Élément 1\n2. Élément 2\n3. Élément 3';
    case 'quote': return 'Citation marquante ou extrait important...';
    case 'table': return 'Colonne A | Colonne B | Colonne C\n---|---|---\nValeur 1 | Valeur 2 | Valeur 3';
    case 'image': return '';
    case 'video': return '';
    case 'audio': return '';
    case 'columns': return 'Contenu colonne gauche...';
    case 'button': return 'Cliquez ici';
    case 'separator': return '';
    default: return '';
  }
}

function renderBlockHtml(block: Block): string {
  const st = block.style || {};
  const styleAttr = [
    st.color ? `color:${st.color}` : '',
    st.background ? `background:${st.background}` : '',
    st.fontSize === 'sm' ? 'font-size:0.875rem' :
      st.fontSize === 'lg' ? 'font-size:1.125rem' :
      st.fontSize === 'xl' ? 'font-size:1.25rem' : '',
    st.align ? `text-align:${st.align}` : '',
    st.bold ? 'font-weight:bold' : '',
    st.italic ? 'font-style:italic' : '',
  ].filter(Boolean).join(';');
  const style = styleAttr ? ` style="${styleAttr}"` : '';

  switch (block.type) {
    case 'h1': return `<h1${style} class="text-3xl font-bold mb-4">${block.content}</h1>`;
    case 'h2': return `<h2${style} class="text-2xl font-bold mb-3">${block.content}</h2>`;
    case 'h3': return `<h3${style} class="text-xl font-bold mb-2">${block.content}</h3>`;
    case 'h4': return `<h4${style} class="text-lg font-bold mb-2">${block.content}</h4>`;
    case 'paragraph': return `<p${style} class="mb-4 leading-relaxed">${block.content}</p>`;
    case 'ul': return `<ul${style} class="list-disc pl-6 mb-4 space-y-1">${block.content.split('\n').map(l => `<li>${l.replace(/^-\s*/, '')}</li>`).join('')}</ul>`;
    case 'ol': return `<ol${style} class="list-decimal pl-6 mb-4 space-y-1">${block.content.split('\n').map(l => `<li>${l.replace(/^\d+\.\s*/, '')}</li>`).join('')}</ol>`;
    case 'quote': return `<blockquote${style} class="border-l-4 border-[#C9A84C] pl-4 italic text-gray-600 my-4">${block.content}</blockquote>`;
    case 'separator': return `<hr class="my-6 border-gray-300" />`;
    case 'image': return block.url ? `<figure class="my-4"><img src="${block.url}" alt="${block.alt || ''}" class="rounded-xl max-w-full" />${block.alt ? `<figcaption class="text-center text-sm text-gray-500 mt-1">${block.alt}</figcaption>` : ''}</figure>` : '';
    case 'video': return block.url ? `<div class="my-4 aspect-video"><iframe src="${block.url}" class="w-full h-full rounded-xl" allowfullscreen></iframe></div>` : '';
    case 'audio': return block.url ? `<audio controls class="w-full my-4"><source src="${block.url}" /></audio>` : '';
    case 'button': return `<div class="my-4 text-${st.align || 'left'}"><a href="${block.url || '#'}" class="inline-block px-6 py-2.5 bg-[#C9A84C] text-[#0D2B45] font-bold rounded-xl hover:bg-[#E8D5A3] transition-colors">${block.content}</a></div>`;
    case 'columns': return `<div class="grid grid-cols-2 gap-6 my-4"><div>${block.content}</div><div>${block.col2 || ''}</div></div>`;
    case 'table': {
      const rows = block.content.split('\n');
      if (rows.length < 2) return '<table></table>';
      const headers = rows[0].split('|').map(c => `<th class="px-3 py-2 bg-[#0D2B45] text-white text-xs font-bold uppercase">${c.trim()}</th>`).join('');
      const bodyRows = rows.slice(2).map(r =>
        `<tr class="border-b border-gray-200 hover:bg-gray-50">${r.split('|').map(c => `<td class="px-3 py-2 text-sm">${c.trim()}</td>`).join('')}</tr>`
      ).join('');
      return `<div class="overflow-x-auto my-4"><table class="w-full border-collapse rounded-xl overflow-hidden shadow-sm"><thead><tr>${headers}</tr></thead><tbody>${bodyRows}</tbody></table></div>`;
    }
    default: return `<div>${block.content}</div>`;
  }
}

function getBlockMeta(type: BlockType) {
  return BLOCK_MENU.find(b => b.type === type) || BLOCK_MENU[0];
}

// ─────────────────────────────────────────────────────────
// COMPOSANT PRINCIPAL
// ─────────────────────────────────────────────────────────
interface ReportBlockEditorProps {
  value: string;
  onChange: (html: string) => void;
  themeMode?: 'dark' | 'light';
  onPublish?: (status: 'draft' | 'published' | 'scheduled', scheduledAt?: string) => void;
}

export default function ReportBlockEditor({
  value,
  onChange,
  themeMode = 'dark',
  onPublish,
}: ReportBlockEditorProps) {
  const t = themeMode;
  const isLight = t === 'light';

  // State des blocs
  const [blocks, setBlocks] = useState<Block[]>(() => {
    if (value && value.trim().startsWith('[')) {
      try { return JSON.parse(value); } catch {}
    }
    if (value && value.trim()) {
      return [{ id: genId(), type: 'paragraph', content: value }];
    }
    return [{ id: genId(), type: 'paragraph', content: '' }];
  });

  // UI State
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editorMode, setEditorMode] = useState<'edit' | 'select'>('edit');
  const [showListPanel, setShowListPanel] = useState(false);
  const [showBlockMenu, setShowBlockMenu] = useState(false);
  const [insertAfter, setInsertAfter] = useState<string | null>(null);
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [previewMode, setPreviewMode] = useState<PreviewMode>(null);
  const [showPublishPanel, setShowPublishPanel] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');

  const menuRef = useRef<HTMLDivElement>(null);

  // Synchro externe si la prop `value` change depuis le parent
  useEffect(() => {
    if (value && value.trim().startsWith('[')) {
      try {
        const parsed = JSON.parse(value);
        if (JSON.stringify(parsed) !== JSON.stringify(blocks)) {
          setBlocks(parsed);
        }
      } catch {}
    }
  }, [value]);

  // Synchronisation vers le parent
  const syncToParent = useCallback((newBlocks: Block[]) => {
    setBlocks(newBlocks);
    onChange(JSON.stringify(newBlocks));
  }, [onChange]);

  const selectedBlock = blocks.find(b => b.id === selectedId) || null;

  // CRUD Operations
  const updateBlock = (id: string, updates: Partial<Block>) => {
    syncToParent(blocks.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const updateStyle = (id: string, style: Partial<BlockStyle>) => {
    const b = blocks.find(b => b.id === id);
    if (!b) return;
    syncToParent(blocks.map(bl => bl.id === id ? { ...bl, style: { ...bl.style, ...style } } : bl));
  };

  const addBlock = (type: BlockType, afterId?: string | null) => {
    const newBlock: Block = { id: genId(), type, content: defaultContent(type) };
    if (afterId) {
      const idx = blocks.findIndex(b => b.id === afterId);
      const newBlocks = [...blocks];
      newBlocks.splice(idx + 1, 0, newBlock);
      syncToParent(newBlocks);
    } else {
      syncToParent([...blocks, newBlock]);
    }
    setSelectedId(newBlock.id);
    setShowBlockMenu(false);
    setInsertAfter(null);
  };

  const duplicateBlock = (id: string) => {
    const idx = blocks.findIndex(b => b.id === id);
    const copy = { ...blocks[idx], id: genId() };
    const newBlocks = [...blocks];
    newBlocks.splice(idx + 1, 0, copy);
    syncToParent(newBlocks);
  };

  const removeBlock = (id: string) => {
    if (blocks.length <= 1) {
      syncToParent([{ id: genId(), type: 'paragraph', content: '' }]);
      setSelectedId(null);
      return;
    }
    syncToParent(blocks.filter(b => b.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const moveBlock = (id: string, dir: 'up' | 'down') => {
    const idx = blocks.findIndex(b => b.id === id);
    if (dir === 'up' && idx === 0) return;
    if (dir === 'down' && idx === blocks.length - 1) return;
    const newBlocks = [...blocks];
    const target = dir === 'up' ? idx - 1 : idx + 1;
    [newBlocks[idx], newBlocks[target]] = [newBlocks[target], newBlocks[idx]];
    syncToParent(newBlocks);
  };

  // ⚠️ SÉCURITÉ : le contenu des blocs (saisi par l'utilisateur) est injecté
  // dans le HTML — il est assaini par DOMPurify avant tout rendu pour éviter
  // toute injection XSS (script, event handlers, iframes malveillantes...).
  const previewHtml = DOMPurify.sanitize(blocks.map(renderBlockHtml).join('\n'));

  const bgSurface = isLight ? 'bg-slate-50' : 'bg-[#091D2F]';
  const border = isLight ? 'border-gray-200' : 'border-white/8';
  const text = isLight ? 'text-slate-900' : 'text-white';
  const muted = isLight ? 'text-gray-500' : 'text-gray-400';
  const inputCls = `w-full border rounded-lg py-1.5 px-2.5 text-xs outline-none ${isLight ? 'bg-white border-gray-300 text-slate-900 focus:border-[#C9A84C]' : 'bg-[#0D2B45] border-white/10 text-white focus:border-[#C9A84C]'}`;

  return (
    <div className={`rounded-2xl border ${border} overflow-hidden`} onClick={(e) => e.stopPropagation()}>

      {/* ── Toolbar (tous les boutons ont type="button") ── */}
      <div className={`flex items-center gap-1 px-3 py-2 border-b ${border} ${isLight ? 'bg-slate-50' : 'bg-[#091D2F]'} flex-wrap`}>

        {/* Mode toggle */}
        <div className={`flex rounded-lg border ${border} overflow-hidden mr-2`}>
          <button
            type="button"
            onClick={() => setEditorMode('edit')}
            className={`px-2.5 py-1.5 text-[9px] font-mono font-bold uppercase flex items-center gap-1 transition-colors cursor-pointer ${editorMode === 'edit' ? 'bg-[#C9A84C] text-[#0D2B45]' : `${muted} hover:${text}`}`}
          >
            <PenLine className="w-3 h-3" /> Édition
          </button>
          <button
            type="button"
            onClick={() => setEditorMode('select')}
            className={`px-2.5 py-1.5 text-[9px] font-mono font-bold uppercase flex items-center gap-1 transition-colors cursor-pointer ${editorMode === 'select' ? 'bg-[#C9A84C] text-[#0D2B45]' : `${muted} hover:${text}`}`}
          >
            <MousePointer className="w-3 h-3" /> Sélection
          </button>
        </div>

        <div className={`w-px h-5 ${isLight ? 'bg-gray-200' : 'bg-white/10'} mx-1`} />

        {/* Format rapide */}
        {selectedBlock && ['paragraph', 'h1', 'h2', 'h3', 'h4', 'quote'].includes(selectedBlock.type) && (
          <>
            <button
              type="button"
              onClick={() => updateStyle(selectedId!, { bold: !selectedBlock.style?.bold })}
              className={`p-1.5 rounded cursor-pointer transition-colors ${selectedBlock.style?.bold ? 'bg-[#C9A84C] text-[#0D2B45]' : `${muted} hover:${text}`}`}
              title="Gras"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => updateStyle(selectedId!, { italic: !selectedBlock.style?.italic })}
              className={`p-1.5 rounded cursor-pointer transition-colors ${selectedBlock.style?.italic ? 'bg-[#C9A84C] text-[#0D2B45]' : `${muted} hover:${text}`}`}
              title="Italique"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>

            <div className={`w-px h-5 ${isLight ? 'bg-gray-200' : 'bg-white/10'} mx-1`} />

            {(['left', 'center', 'right'] as const).map(a => (
              <button
                key={a}
                type="button"
                onClick={() => updateStyle(selectedId!, { align: a })}
                className={`p-1.5 rounded cursor-pointer transition-colors ${selectedBlock.style?.align === a ? 'bg-[#C9A84C] text-[#0D2B45]' : `${muted} hover:${text}`}`}
                title={`Aligner ${a}`}
              >
                {a === 'left' ? <AlignLeft className="w-3.5 h-3.5" /> : a === 'center' ? <AlignCenter className="w-3.5 h-3.5" /> : <AlignRight className="w-3.5 h-3.5" />}
              </button>
            ))}

            <div className={`w-px h-5 ${isLight ? 'bg-gray-200' : 'bg-white/10'} mx-1`} />
          </>
        )}

        {/* Style panel toggle */}
        {selectedBlock && (
          <button
            type="button"
            onClick={() => setShowStylePanel(!showStylePanel)}
            className={`p-1.5 rounded cursor-pointer transition-colors flex items-center gap-1 text-[9px] font-mono font-bold ${showStylePanel ? 'bg-[#C9A84C] text-[#0D2B45]' : `${muted} hover:${text}`}`}
          >
            <Palette className="w-3.5 h-3.5" /> Style
          </button>
        )}

        <div className="flex-1" />

        {/* List panel */}
        <button
          type="button"
          onClick={() => setShowListPanel(!showListPanel)}
          className={`p-1.5 rounded cursor-pointer transition-colors flex items-center gap-1 text-[9px] font-mono font-bold ${showListPanel ? 'bg-[#C9A84C] text-[#0D2B45]' : `${muted} hover:${text}`}`}
        >
          <Layers className="w-3.5 h-3.5" /> Vue liste
        </button>

        {/* Preview */}
        <button
          type="button"
          onClick={() => setPreviewMode(previewMode === 'desktop' ? null : 'desktop')}
          className={`p-1.5 rounded cursor-pointer transition-colors ${previewMode === 'desktop' ? 'bg-[#1ABB9C] text-white' : `${muted} hover:${text}`}`}
          title="Prévisualiser Desktop"
        >
          <Monitor className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setPreviewMode(previewMode === 'mobile' ? null : 'mobile')}
          className={`p-1.5 rounded cursor-pointer transition-colors ${previewMode === 'mobile' ? 'bg-[#1ABB9C] text-white' : `${muted} hover:${text}`}`}
          title="Prévisualiser Mobile"
        >
          <Smartphone className="w-3.5 h-3.5" />
        </button>

        {/* Publish */}
        <button
          type="button"
          onClick={() => setShowPublishPanel(!showPublishPanel)}
          className={`ml-1 flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[9px] font-bold uppercase cursor-pointer transition-all ${showPublishPanel ? 'bg-[#C9A84C] text-[#0D2B45]' : 'bg-[#C9A84C]/15 text-[#C9A84C] hover:bg-[#C9A84C]/25'}`}
        >
          <Send className="w-3 h-3" /> Publier
        </button>
      </div>

      {/* ── Style Panel ── */}
      <AnimatePresence>
        {showStylePanel && selectedBlock && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`border-b ${border} px-4 py-3 ${bgSurface} overflow-hidden`}
          >
            <div className="flex flex-wrap gap-4 items-end">
              <div>
                <label className={`block text-[9px] font-mono uppercase mb-1 font-bold ${muted}`}>Couleur du texte</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={selectedBlock.style?.color || '#000000'}
                    onChange={e => updateStyle(selectedId!, { color: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer border border-white/10 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => updateStyle(selectedId!, { color: undefined })}
                    className={`text-[9px] font-mono ${muted} hover:text-red-400 cursor-pointer`}
                  >
                    Réinitialiser
                  </button>
                </div>
              </div>

              <div>
                <label className={`block text-[9px] font-mono uppercase mb-1 font-bold ${muted}`}>Arrière-plan</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={selectedBlock.style?.background || '#ffffff'}
                    onChange={e => updateStyle(selectedId!, { background: e.target.value })}
                    className="w-7 h-7 rounded cursor-pointer border border-white/10 bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => updateStyle(selectedId!, { background: undefined })}
                    className={`text-[9px] font-mono ${muted} hover:text-red-400 cursor-pointer`}
                  >
                    Réinitialiser
                  </button>
                </div>
              </div>

              <div>
                <label className={`block text-[9px] font-mono uppercase mb-1 font-bold ${muted}`}>Taille du texte</label>
                <select
                  value={selectedBlock.style?.fontSize || 'base'}
                  onChange={e => updateStyle(selectedId!, { fontSize: e.target.value as any })}
                  className={`${inputCls} w-28`}
                >
                  <option value="sm">Petit (sm)</option>
                  <option value="base">Normal (base)</option>
                  <option value="lg">Grand (lg)</option>
                  <option value="xl">Très grand (xl)</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Publish Panel ── */}
      <AnimatePresence>
        {showPublishPanel && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`border-b ${border} px-4 py-3 ${bgSurface} overflow-hidden`}
          >
            <div className="flex flex-wrap gap-3 items-center">
              <span className={`text-[10px] font-mono font-bold uppercase ${muted}`}>Publication :</span>
              <button
                type="button"
                onClick={() => onPublish?.('draft')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-[9px] font-bold uppercase cursor-pointer transition-colors ${isLight ? 'border-gray-300 text-gray-600 hover:border-gray-400' : 'border-white/10 text-gray-400 hover:border-white/20'}`}
              >
                <Save className="w-3 h-3" /> Enregistrer en brouillon
              </button>
              <button
                type="button"
                onClick={() => onPublish?.('published')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-[9px] font-bold uppercase cursor-pointer hover:bg-emerald-500/25 transition-colors"
              >
                <Send className="w-3 h-3" /> Publier maintenant
              </button>
              <div className="flex items-center gap-2">
                <Clock className={`w-3 h-3 ${muted}`} />
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={e => setScheduledAt(e.target.value)}
                  className={`${inputCls} w-44`}
                />
                <button
                  type="button"
                  onClick={() => scheduledAt && onPublish?.('scheduled', scheduledAt)}
                  disabled={!scheduledAt}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C9A84C]/15 border border-[#C9A84C]/30 text-[#C9A84C] font-mono text-[9px] font-bold uppercase cursor-pointer hover:bg-[#C9A84C]/25 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Planifier
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Area ── */}
      <div className="flex min-h-[420px]">

        {/* ── List Panel (Vue structure) ── */}
        <AnimatePresence>
          {showListPanel && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 220, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className={`border-r ${border} ${bgSurface} overflow-hidden shrink-0`}
            >
              <div className="w-[220px] p-3 space-y-1 overflow-y-auto max-h-[500px]">
                <p className={`text-[9px] font-mono font-bold uppercase ${muted} pb-1 border-b ${border}`}>
                  Structure — {blocks.length} bloc{blocks.length > 1 ? 's' : ''}
                </p>
                {blocks.map((block, i) => {
                  const meta = getBlockMeta(block.type);
                  const Icon = meta.icon;
                  return (
                    <button
                      key={block.id}
                      type="button"
                      onClick={() => setSelectedId(block.id)}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left cursor-pointer transition-colors ${selectedId === block.id ? 'bg-[#C9A84C] text-[#0D2B45]' : `${isLight ? 'hover:bg-gray-100' : 'hover:bg-white/5'} ${text}`}`}
                    >
                      <Icon className="w-3 h-3 shrink-0" />
                      <span className="text-[10px] font-mono truncate">{i + 1}. {meta.label}</span>
                      <div className="flex gap-0.5 ml-auto shrink-0">
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); moveBlock(block.id, 'up'); }}
                          className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
                        >
                          <ChevronUp className="w-2.5 h-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); moveBlock(block.id, 'down'); }}
                          className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
                        >
                          <ChevronDown className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Editor or Preview ── */}
        {previewMode ? (
          <div className="flex-1 overflow-auto p-6 flex justify-center">
            <div className={`bg-white rounded-2xl shadow-lg border border-gray-200 p-8 ${previewMode === 'mobile' ? 'w-[375px]' : 'w-full max-w-3xl'} transition-all duration-500`}>
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  {previewMode === 'mobile' ? <Smartphone className="w-4 h-4 text-[#C9A84C]" /> : <Monitor className="w-4 h-4 text-[#C9A84C]" />}
                  <span className="text-[10px] font-mono text-gray-400 uppercase font-bold">
                    Prévisualisation — {previewMode === 'mobile' ? 'Mobile (375px)' : 'Desktop'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewMode(null)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div
                className="prose prose-sm max-w-none text-slate-800"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-auto p-4 space-y-2">

            {/* ── Menu flottant d'ajout de bloc ── */}
            <AnimatePresence>
              {showBlockMenu && (
                <motion.div
                  ref={menuRef}
                  initial={{ opacity: 0, scale: 0.95, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  className={`${isLight ? 'bg-white border-gray-200' : 'bg-[#0D2B45] border-white/10'} border rounded-2xl shadow-2xl p-4 mb-2`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[10px] font-mono font-bold uppercase ${muted}`}>Ajouter un bloc</span>
                    <button
                      type="button"
                      onClick={() => setShowBlockMenu(false)}
                      className={`${muted} hover:text-red-400 cursor-pointer`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {['Texte', 'Médias', 'Mise en page'].map(group => (
                    <div key={group} className="mb-3">
                      <p className={`text-[9px] font-mono font-bold uppercase ${muted} mb-1.5`}>{group}</p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {BLOCK_MENU.filter(b => b.group === group).map(b => {
                          const Icon = b.icon;
                          return (
                            <button
                              key={b.type}
                              type="button"
                              onClick={() => addBlock(b.type, insertAfter)}
                              className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border cursor-pointer transition-all hover:border-[#C9A84C] hover:bg-[#C9A84C]/10 ${isLight ? 'border-gray-200 bg-slate-50' : 'border-white/5 bg-white/3'}`}
                              title={b.desc}
                            >
                              <Icon className="w-4 h-4 text-[#C9A84C]" />
                              <span className={`text-[8px] font-mono text-center leading-tight ${text}`}>{b.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Liste des blocs ── */}
            <Reorder.Group axis="y" values={blocks} onReorder={syncToParent} className="space-y-2">
              {blocks.map((block) => {
                const isSelected = selectedId === block.id;
                const meta = getBlockMeta(block.type);
                const Icon = meta.icon;

                return (
                  <Reorder.Item
                    key={block.id}
                    value={block}
                    className={`group relative rounded-xl border transition-all ${
                      isSelected
                        ? `border-[#C9A84C] ring-1 ring-[#C9A84C]/30 ${isLight ? 'bg-amber-50/40' : 'bg-[#C9A84C]/5'}`
                        : `${border} ${isLight ? 'bg-slate-50 hover:border-gray-400' : 'bg-[#091D2F]/60 hover:border-white/20'}`
                    }`}
                    onClick={() => editorMode === 'select' ? setSelectedId(block.id) : undefined}
                  >
                    {/* Header du bloc */}
                    <div className={`flex items-center gap-2 px-3 py-1.5 border-b ${isSelected ? 'border-[#C9A84C]/20' : `${border} opacity-0 group-hover:opacity-100`} transition-opacity`}>
                      <GripVertical className={`w-3.5 h-3.5 ${muted} cursor-grab`} />
                      <Icon className="w-3 h-3 text-[#C9A84C]" />
                      <span className={`text-[9px] font-mono font-bold uppercase ${muted} flex-1`}>{meta.label}</span>

                      {/* Actions bloc */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(block.id, 'up')}
                          className={`p-1 rounded ${muted} hover:${text} cursor-pointer`}
                          title="Monter"
                        >
                          <ChevronUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(block.id, 'down')}
                          className={`p-1 rounded ${muted} hover:${text} cursor-pointer`}
                          title="Descendre"
                        >
                          <ChevronDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateBlock(block.id)}
                          className={`p-1 rounded ${muted} hover:text-[#C9A84C] cursor-pointer`}
                          title="Dupliquer"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => { setInsertAfter(block.id); setShowBlockMenu(true); }}
                          className={`p-1 rounded ${muted} hover:text-[#1ABB9C] cursor-pointer`}
                          title="Insérer après"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(block.id)}
                          className={`p-1 rounded ${muted} hover:text-red-400 cursor-pointer`}
                          title="Supprimer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Contenu du bloc */}
                    <div className="p-3" onClick={() => setSelectedId(block.id)}>
                      <BlockContent
                        block={block}
                        isEdit={editorMode === 'edit'}
                        isLight={isLight}
                        text={text}
                        muted={muted}
                        inputCls={inputCls}
                        onChange={(updates) => updateBlock(block.id, updates)}
                      />
                    </div>
                  </Reorder.Item>
                );
              })}
            </Reorder.Group>

            {/* ── Bouton ajouter bloc principal ── */}
            <button
              type="button"
              onClick={() => { setInsertAfter(null); setShowBlockMenu(!showBlockMenu); }}
              className={`w-full py-2.5 rounded-xl border-2 border-dashed font-mono text-[10px] font-bold uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isLight
                  ? 'border-gray-300 text-gray-400 hover:border-[#C9A84C] hover:text-[#C9A84C]'
                  : 'border-white/10 text-gray-500 hover:border-[#C9A84C]/50 hover:text-[#C9A84C]'
              }`}
            >
              <Plus className="w-4 h-4" />
              Ajouter un bloc
            </button>
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div className={`flex items-center justify-between px-4 py-2 border-t ${border} ${bgSurface}`}>
        <span className={`text-[9px] font-mono ${muted}`}>
          {blocks.length} bloc{blocks.length > 1 ? 's' : ''} · Glissez pour réorganiser · Cliquez pour sélectionner
        </span>
        <span className={`text-[9px] font-mono text-[#C9A84C]`}>
          Éditeur de rapports Marinef
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// BLOC IMAGE AVEC OPTION STOCKAGE / UPLOAD DUPLICATE/CLOUD
// ─────────────────────────────────────────────────────────
function BlockImageContent({ block, isLight, text, muted, inputCls, onChange }: BlockContentProps) {
  const [sourceMode, setSourceMode] = useState<'upload' | 'url'>(
    block.url && (block.url.startsWith('http://') || block.url.startsWith('https://')) && !block.url.includes('storage/v1/object')
      ? 'url'
      : 'upload'
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'reports',
        prefix: 'report_img_',
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        onChange({ url });
      }
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-3">
      {/* Selector mode insertion */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0D2B45]/40 border border-white/5 w-fit">
        <button
          type="button"
          onClick={() => setSourceMode('upload')}
          className={`px-3 py-1 rounded-lg text-[9px] font-mono font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
            sourceMode === 'upload' ? 'bg-[#C9A84C] text-[#0D2B45]' : `${muted} hover:${text}`
          }`}
        >
          <Upload className="w-3 h-3" /> Stockage Supabase / Fichier
        </button>
        <button
          type="button"
          onClick={() => setSourceMode('url')}
          className={`px-3 py-1 rounded-lg text-[9px] font-mono font-bold uppercase flex items-center gap-1.5 transition-all cursor-pointer ${
            sourceMode === 'url' ? 'bg-[#C9A84C] text-[#0D2B45]' : `${muted} hover:${text}`
          }`}
        >
          <LinkIcon className="w-3 h-3" /> URL Externe
        </button>
      </div>

      {sourceMode === 'upload' ? (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            className="hidden"
            onChange={handleFileSelect}
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
              isLight
                ? 'border-gray-300 hover:border-[#C9A84C] bg-slate-50'
                : 'border-white/10 hover:border-[#C9A84C] bg-black/20'
            }`}
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <Loader2 className="w-6 h-6 text-[#C9A84C] animate-spin" />
                <p className={`text-xs font-mono font-bold ${text}`}>Upload vers le stockage cloud ({uploadProgress}%)...</p>
                <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden max-w-xs">
                  <div className="bg-[#C9A84C] h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            ) : block.url ? (
              <div className="flex flex-col items-center gap-2">
                <img src={block.url} alt={block.alt || ''} className="rounded-xl max-h-48 object-contain" />
                <p className="text-[9px] font-mono text-emerald-500 font-bold">✓ Image dans le stockage · Cliquez pour la remplacer</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5 py-3">
                <ImageIcon className="w-7 h-7 text-[#C9A84C] mb-1" />
                <p className={`text-xs font-semibold ${text}`}>Cliquez ou glissez-déposez une image ici</p>
                <p className={`text-[9px] font-mono ${muted}`}>Importation directe vers le stockage cloud (PNG, JPEG, WebP, SVG)</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <input
          value={block.url || ''}
          onChange={e => onChange({ url: e.target.value })}
          className={inputCls}
          placeholder="Saisissez l'URL de l'image (ex: https://images.unsplash.com/...)"
        />
      )}

      {/* Légende / Alt text */}
      <input
        value={block.alt || ''}
        onChange={e => onChange({ alt: e.target.value })}
        className={inputCls}
        placeholder="Texte alternatif / Légende de l'image (optionnel)"
      />

      {/* Preview si mode URL et URL présente */}
      {sourceMode === 'url' && block.url && (
        <img src={block.url} alt={block.alt || ''} className="rounded-xl max-h-48 object-contain mt-2 border border-white/10" />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// RENDERER INTERNE DES BLOCS
// ─────────────────────────────────────────────────────────
interface BlockContentProps {
  block: Block;
  isEdit: boolean;
  isLight: boolean;
  text: string;
  muted: string;
  inputCls: string;
  onChange: (u: Partial<Block>) => void;
}

function BlockContent({ block, isEdit, isLight, text, muted, inputCls, onChange }: BlockContentProps) {
  const ta = `w-full bg-transparent outline-none resize-none font-sans text-sm leading-relaxed ${text} placeholder-gray-500`;
  const st = block.style || {};
  const styleObj: React.CSSProperties = {
    color: st.color,
    backgroundColor: st.background,
    fontSize: st.fontSize === 'sm' ? '0.875rem' : st.fontSize === 'lg' ? '1.125rem' : st.fontSize === 'xl' ? '1.25rem' : undefined,
    textAlign: st.align,
    fontWeight: st.bold ? 'bold' : undefined,
    fontStyle: st.italic ? 'italic' : undefined,
  };

  if (block.type === 'separator') {
    return <hr className={`my-1 ${isLight ? 'border-gray-300' : 'border-white/20'}`} />;
  }

  if (block.type === 'image') {
    return <BlockImageContent block={block} isEdit={isEdit} isLight={isLight} text={text} muted={muted} inputCls={inputCls} onChange={onChange} />;
  }

  if (block.type === 'video') {
    return (
      <div className="space-y-2">
        <input value={block.url || ''} onChange={e => onChange({ url: e.target.value })}
          className={inputCls} placeholder="URL de la vidéo (YouTube embed, Vimeo...)" />
        {block.url && (
          <div className="aspect-video rounded-xl overflow-hidden bg-black/20 mt-2">
            <iframe src={block.url} className="w-full h-full" allowFullScreen title="Vidéo" />
          </div>
        )}
      </div>
    );
  }

  if (block.type === 'audio') {
    return (
      <div className="space-y-2">
        <input value={block.url || ''} onChange={e => onChange({ url: e.target.value })}
          className={inputCls} placeholder="URL du fichier audio (MP3, OGG...)" />
        {block.url && (
          <audio controls className="w-full mt-2">
            <source src={block.url} />
          </audio>
        )}
      </div>
    );
  }

  if (block.type === 'button') {
    return (
      <div className="space-y-2">
        <input value={block.content} onChange={e => onChange({ content: e.target.value })}
          className={inputCls} placeholder="Texte du bouton" />
        <input value={block.url || ''} onChange={e => onChange({ url: e.target.value })}
          className={inputCls} placeholder="URL de destination (https://...)" />
        <div className="mt-2">
          <a href={block.url || '#'} className="inline-block px-5 py-2 bg-[#C9A84C] text-[#0D2B45] font-bold rounded-xl text-sm">
            {block.content || 'Bouton'}
          </a>
        </div>
      </div>
    );
  }

  if (block.type === 'columns') {
    return (
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className={`text-[8px] font-mono uppercase font-bold ${muted} mb-1`}>Colonne gauche</p>
          <textarea value={block.content} onChange={e => onChange({ content: e.target.value })}
            className={`${ta} min-h-[80px] border rounded-lg p-2 ${isLight ? 'border-gray-200 bg-white' : 'border-white/10 bg-white/3'}`}
            style={styleObj} rows={4} />
        </div>
        <div>
          <p className={`text-[8px] font-mono uppercase font-bold ${muted} mb-1`}>Colonne droite</p>
          <textarea value={block.col2 || ''} onChange={e => onChange({ col2: e.target.value })}
            className={`${ta} min-h-[80px] border rounded-lg p-2 ${isLight ? 'border-gray-200 bg-white' : 'border-white/10 bg-white/3'}`}
            rows={4} />
        </div>
      </div>
    );
  }

  if (block.type === 'quote') {
    return (
      <div className={`border-l-4 border-[#C9A84C] pl-4 ${isLight ? 'bg-amber-50' : 'bg-[#C9A84C]/5'} rounded-r-xl py-3 pr-3`}>
        <textarea value={block.content} onChange={e => onChange({ content: e.target.value })}
          className={`${ta} italic`} style={styleObj} rows={3}
          placeholder="Citation ou extrait important..." />
      </div>
    );
  }

  if (block.type === 'h1') return (
    <input value={block.content} onChange={e => onChange({ content: e.target.value })}
      className={`w-full bg-transparent outline-none font-heading text-2xl font-extrabold ${text}`}
      style={styleObj} placeholder="Grand Titre H1" />
  );
  if (block.type === 'h2') return (
    <input value={block.content} onChange={e => onChange({ content: e.target.value })}
      className={`w-full bg-transparent outline-none font-heading text-xl font-bold ${text}`}
      style={styleObj} placeholder="Titre de Section H2" />
  );
  if (block.type === 'h3') return (
    <input value={block.content} onChange={e => onChange({ content: e.target.value })}
      className={`w-full bg-transparent outline-none font-heading text-lg font-semibold ${text}`}
      style={styleObj} placeholder="Sous-titre H3" />
  );
  if (block.type === 'h4') return (
    <input value={block.content} onChange={e => onChange({ content: e.target.value })}
      className={`w-full bg-transparent outline-none font-heading text-base font-semibold ${text}`}
      style={styleObj} placeholder="Titre niveau 4 H4" />
  );

  if (block.type === 'table') {
    return (
      <div className="space-y-2">
        <p className={`text-[9px] font-mono ${muted}`}>Format: Colonne A | Colonne B · Ligne de séparation: ---|--- · Puis les données</p>
        <textarea value={block.content} onChange={e => onChange({ content: e.target.value })}
          className={`w-full border rounded-lg p-2.5 font-mono text-xs outline-none ${isLight ? 'bg-white border-gray-200 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`}
          rows={6} placeholder="Colonne A | Colonne B | Colonne C&#10;---|---|---&#10;Valeur 1 | Valeur 2 | Valeur 3" />
        {block.content.includes('|') && (
          <div className="overflow-x-auto rounded-xl border border-white/10 mt-1"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(renderBlockHtml(block)) }} />
        )}
      </div>
    );
  }

  return (
    <textarea
      value={block.content}
      onChange={e => onChange({ content: e.target.value })}
      className={ta}
      style={styleObj}
      rows={block.type === 'ul' || block.type === 'ol' ? 4 : 3}
      placeholder={
        block.type === 'ul' ? '- Élément 1\n- Élément 2\n- Élément 3' :
        block.type === 'ol' ? '1. Élément 1\n2. Élément 2\n3. Élément 3' :
        'Saisissez votre texte ici...'
      }
    />
  );
}
