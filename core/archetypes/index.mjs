/**
 * ChooseLove Archetypes Registry (core/archetypes/index.mjs)
 *
 * Aggregates all 87 handcrafted original cover archetypes across 11 aesthetic families
 * and 7 decoupled spatial topologies, exposing clean lookup & grouping APIs for the brain & UI.
 */

import { TECH_RETRO_ARCHETYPES } from './tech_retro.mjs';
import { EDITORIAL_ART_ARCHETYPES } from './editorial_art.mjs';
import { POP_OBJECTS_ARCHETYPES } from './pop_objects.mjs';
import { LAYOUTS_MASTER_ARCHETYPES } from './layouts_master.mjs';
import { LAYOUTS_SIGNATURE_ARCHETYPES } from './layouts_signature.mjs';
import { LAYOUTS_ATELIER_ARCHETYPES } from './layouts_atelier.mjs';
import { isSynthArchetypeId, resolveSynthArchetype } from '../layout_synthesizer.mjs';
import { isLayoutCatalogId, resolveLayoutCatalogArchetype } from '../layout_catalog.mjs';

export const ARCHETYPE_FAMILIES = [
  { id: 'tech-retro', name: '现代科技与复古 OS' },
  { id: 'silicon-minimal', name: '硅谷极简与产品白板' },
  { id: 'hardware', name: '精工硬件与交通导视' },
  { id: 'design-history', name: '百年平面设计传奇' },
  { id: 'minimal-eastern', name: '极简画册与东方侘寂' },
  { id: 'cinema-healing', name: '电影童话与水墨画卷' },
  { id: 'print-objects', name: '出版物与经典器物拟物' },
  { id: 'pop-comic', name: '高点击漫画与警戒视觉' },
  { id: 'data-science', name: '数据实据、霓虹与天文' },
  { id: 'layout-masters', name: '先锋网格与破格排版' },
  { id: 'signature-curated', name: '私藏精选 · 破格特调' },
  { id: 'atelier-editorial', name: '编辑部与当代画廊' },
];

export const TOPOLOGY_CATEGORIES = [
  { id: 'side-split', name: '左右分栏 · 侧翼', short: '左右/侧翼', desc: '左右双栏、90°顶天侧柱、双联戏票与折页竖栏' },
  { id: 'quadrant-grid', name: '四象限 · 网格报刊', short: '四象限/网格', desc: '瑞士62:38十字象限、蒙德里安、Treemap、黄金螺旋与复古头版' },
  { id: 'portal-orbit', name: '圆盘拱门 · 轨道', short: '圆盘/轨道', desc: '极坐标同心圆、有机Blob、罗马拱门、星盘、准星与钥匙孔' },
  { id: 'collage-slant', name: '斜切拼贴 · 腰带', short: '斜切/拼贴', desc: '15°旋转网格、剪报大字报、撕纸波浪、书腰带、阶梯与巨括号' },
  { id: 'top-num', name: '巨数置顶压轴', short: '巨数置顶', desc: '上半超大视觉锤数字 + 下半利落标题，彻底倒转视线' },
  { id: 'vertical-spine', name: '竖排书脊 · 竖牌', short: '竖排书脊', desc: '东亚传统竖排书脊、港风霓虹竖牌与精装丝带书脊' },
  { id: 'top-title', name: '经典上标下数', short: '经典上标', desc: '保留高辨识度经典卡片与票据版式（全库压至 <= 20%）' },
];

export const TOPOLOGY_MAP = new Map(TOPOLOGY_CATEGORIES.map((t) => [t.id, t]));

export function getTopologyMeta(id) {
  return TOPOLOGY_MAP.get(id) || TOPOLOGY_CATEGORIES[0];
}

export const ALL_ARCHETYPES = [
  ...TECH_RETRO_ARCHETYPES,
  ...EDITORIAL_ART_ARCHETYPES,
  ...POP_OBJECTS_ARCHETYPES,
  ...LAYOUTS_MASTER_ARCHETYPES,
  ...LAYOUTS_SIGNATURE_ARCHETYPES,
  ...LAYOUTS_ATELIER_ARCHETYPES,
];

export const ARCHETYPE_MAP = new Map(ALL_ARCHETYPES.map((a) => [a.id, a]));

const ARCH_BY_FAMILY = new Map();
const ARCH_BY_GRAMMAR = new Map();
const ARCH_BY_TOPOLOGY = new Map();
for (const a of ALL_ARCHETYPES) {
  if (!ARCH_BY_FAMILY.has(a.family)) ARCH_BY_FAMILY.set(a.family, []);
  ARCH_BY_FAMILY.get(a.family).push(a);
  const g = a.grammar || 'G1';
  if (!ARCH_BY_GRAMMAR.has(g)) ARCH_BY_GRAMMAR.set(g, []);
  ARCH_BY_GRAMMAR.get(g).push(a);
  const t = a.topology || 'top-title';
  if (!ARCH_BY_TOPOLOGY.has(t)) ARCH_BY_TOPOLOGY.set(t, []);
  ARCH_BY_TOPOLOGY.get(t).push(a);
}

export function getArchetype(id) {
  if (isLayoutCatalogId(id)) return resolveLayoutCatalogArchetype(id);
  if (isSynthArchetypeId(id)) return resolveSynthArchetype(id);
  return ARCHETYPE_MAP.get(id) || ALL_ARCHETYPES[0];
}

export function listArchetypesByFamily(familyId) {
  return ARCH_BY_FAMILY.get(familyId) || [];
}

export function listArchetypesByGrammar(grammarId) {
  return ARCH_BY_GRAMMAR.get(grammarId) || [];
}

export function listArchetypesByTopology(topologyId) {
  return ARCH_BY_TOPOLOGY.get(topologyId) || [];
}
