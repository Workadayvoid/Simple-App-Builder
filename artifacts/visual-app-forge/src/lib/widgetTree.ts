export type WidgetType =
  | 'screen' | 'column' | 'row' | 'container' | 'card' | 'scrollview'
  | 'button' | 'text' | 'image' | 'textinput' | 'listview'
  | 'spacer' | 'divider';

export const CONTAINER_TYPES: WidgetType[] = [
  'screen', 'column', 'row', 'container', 'card', 'scrollview', 'listview',
];

export const isContainer = (type: WidgetType) => CONTAINER_TYPES.includes(type);

export interface WidgetProps {
  flex?: number;
  flexDirection?: 'column' | 'row';
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
  gap?: number;
  width?: 'fill' | 'auto' | number;
  height?: 'fill' | 'auto' | number;
  padding?: number;
  paddingHorizontal?: number;
  paddingVertical?: number;
  margin?: number;
  marginBottom?: number;
  marginVertical?: number;
  backgroundColor?: string;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  opacity?: number;
  elevation?: number;
  text?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold' | '300' | '500' | '600';
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  label?: string;
  buttonColor?: string;
  textColor?: string;
  source?: string;
  resizeMode?: 'cover' | 'contain' | 'stretch';
  placeholder?: string;
  stateVar?: string;
  inputType?: 'text' | 'password' | 'email' | 'number';
  dataVar?: string;
}

export interface WidgetNode {
  id: string;
  type: WidgetType;
  name: string;
  props: WidgetProps;
  children: WidgetNode[];
}

export interface Page {
  id: string;
  name: string;
  root: WidgetNode;
}

export interface AppDesign {
  pages: Page[];
  theme: {
    primaryColor: string;
    backgroundColor: string;
    textColor: string;
  };
}

const DEFAULT_PROPS: Record<WidgetType, WidgetProps> = {
  screen: { flex: 1, backgroundColor: '#f9fafb', padding: 16, flexDirection: 'column', gap: 8 },
  column: { flexDirection: 'column', gap: 8, padding: 8, backgroundColor: 'transparent' },
  row: { flexDirection: 'row', gap: 8, padding: 8, alignItems: 'center', backgroundColor: 'transparent' },
  container: { padding: 16, backgroundColor: '#ffffff', borderRadius: 8, marginBottom: 12 },
  card: { padding: 16, backgroundColor: '#ffffff', borderRadius: 12, elevation: 2, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  scrollview: { flex: 1, padding: 0 },
  button: { label: 'Button', buttonColor: '#3B82F6', textColor: '#ffffff', borderRadius: 8, padding: 14, marginBottom: 8 },
  text: { text: 'Text', fontSize: 16, color: '#1f2937', fontWeight: 'normal', marginBottom: 4 },
  image: { source: 'https://picsum.photos/300/200', height: 160, borderRadius: 12, marginBottom: 12, resizeMode: 'cover' },
  textinput: { placeholder: 'Enter text...', stateVar: 'inputValue', borderRadius: 8, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#ffffff' },
  listview: { flex: 1, gap: 8, dataVar: 'items', backgroundColor: 'transparent' },
  spacer: { flex: 1 },
  divider: { height: 1, backgroundColor: '#e5e7eb', marginVertical: 8 },
};

export const WIDGET_DISPLAY_NAMES: Record<WidgetType, string> = {
  screen: 'Screen', column: 'Column', row: 'Row', container: 'Container',
  card: 'Card', scrollview: 'ScrollView', button: 'Button', text: 'Text',
  image: 'Image', textinput: 'TextInput', listview: 'ListView', spacer: 'Spacer', divider: 'Divider',
};

export const WIDGET_ICONS: Record<WidgetType, string> = {
  screen: '📱', column: '⬇', row: '→', container: '▭',
  card: '🃏', scrollview: '↕', button: '🔵', text: 'T',
  image: '🖼', textinput: '✏️', listview: '📋', spacer: '↕', divider: '—',
};

let _counter = Date.now();
export function genId() { return `w${(++_counter).toString(36)}`; }

export function createWidget(type: WidgetType): WidgetNode {
  return {
    id: genId(),
    type,
    name: WIDGET_DISPLAY_NAMES[type],
    props: { ...DEFAULT_PROPS[type] },
    children: [],
  };
}

export function createDefaultPage(name: string): Page {
  const root = createWidget('screen');
  root.name = name;
  root.id = genId();
  return { id: genId(), name, root };
}

export function createDefaultDesign(): AppDesign {
  return {
    pages: [createDefaultPage('Home')],
    theme: { primaryColor: '#3B82F6', backgroundColor: '#f9fafb', textColor: '#1f2937' },
  };
}

export function createTodoTemplate(): AppDesign {
  const screen = createWidget('screen');
  screen.name = 'TodoApp';
  screen.props = { flex: 1, backgroundColor: '#f3f4f6', padding: 20, flexDirection: 'column', gap: 12 };

  const title = createWidget('text');
  title.props = { text: '📝 My Todos', fontSize: 28, fontWeight: 'bold', color: '#111827', marginBottom: 8 };

  const row = createWidget('row');
  row.props = { flexDirection: 'row', gap: 8, padding: 0, backgroundColor: 'transparent' };

  const input = createWidget('textinput');
  input.props = { placeholder: 'Add a new todo...', stateVar: 'newTodo', borderRadius: 10, padding: 14, marginBottom: 0, borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#ffffff', flex: 1 };

  const addBtn = createWidget('button');
  addBtn.props = { label: 'Add', buttonColor: '#3B82F6', textColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 0 };

  row.children = [input, addBtn];

  const list = createWidget('listview');
  list.props = { flex: 1, gap: 8, dataVar: 'todos', backgroundColor: 'transparent' };

  const listItem = createWidget('card');
  listItem.props = { padding: 16, backgroundColor: '#ffffff', borderRadius: 10, marginBottom: 0, borderWidth: 1, borderColor: '#e5e7eb', flexDirection: 'row', alignItems: 'center' };
  const itemText = createWidget('text');
  itemText.props = { text: 'Todo item {index}', fontSize: 16, color: '#374151', flex: 1, marginBottom: 0 };
  listItem.children = [itemText];
  list.children = [listItem];

  screen.children = [title, row, list];

  return {
    pages: [{ id: genId(), name: 'Home', root: screen }],
    theme: { primaryColor: '#3B82F6', backgroundColor: '#f3f4f6', textColor: '#111827' },
  };
}

// ── Immutable tree operations ─────────────────────────────────────────────────

export function findWidget(root: WidgetNode, id: string): WidgetNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const f = findWidget(child, id);
    if (f) return f;
  }
  return null;
}

export function findParentOf(root: WidgetNode, id: string): WidgetNode | null {
  for (const child of root.children) {
    if (child.id === id) return root;
    const f = findParentOf(child, id);
    if (f) return f;
  }
  return null;
}

export function addWidget(root: WidgetNode, parentId: string, newWidget: WidgetNode): WidgetNode {
  if (root.id === parentId) return { ...root, children: [...root.children, newWidget] };
  return { ...root, children: root.children.map(c => addWidget(c, parentId, newWidget)) };
}

export function removeWidget(root: WidgetNode, id: string): WidgetNode {
  return {
    ...root,
    children: root.children
      .filter(c => c.id !== id)
      .map(c => removeWidget(c, id)),
  };
}

export function updateWidgetProps(root: WidgetNode, id: string, props: Partial<WidgetProps>): WidgetNode {
  if (root.id === id) return { ...root, props: { ...root.props, ...props } };
  return { ...root, children: root.children.map(c => updateWidgetProps(c, id, props)) };
}

export function updateWidgetName(root: WidgetNode, id: string, name: string): WidgetNode {
  if (root.id === id) return { ...root, name };
  return { ...root, children: root.children.map(c => updateWidgetName(c, id, name)) };
}

function setChildrenOf(root: WidgetNode, parentId: string, children: WidgetNode[]): WidgetNode {
  if (root.id === parentId) return { ...root, children };
  return { ...root, children: root.children.map(c => setChildrenOf(c, parentId, children)) };
}

export function moveWidgetUp(root: WidgetNode, id: string): WidgetNode {
  const parent = findParentOf(root, id);
  if (!parent) return root;
  const idx = parent.children.findIndex(c => c.id === id);
  if (idx <= 0) return root;
  const ch = [...parent.children];
  [ch[idx - 1], ch[idx]] = [ch[idx], ch[idx - 1]];
  return setChildrenOf(root, parent.id, ch);
}

export function moveWidgetDown(root: WidgetNode, id: string): WidgetNode {
  const parent = findParentOf(root, id);
  if (!parent) return root;
  const idx = parent.children.findIndex(c => c.id === id);
  if (idx < 0 || idx >= parent.children.length - 1) return root;
  const ch = [...parent.children];
  [ch[idx], ch[idx + 1]] = [ch[idx + 1], ch[idx]];
  return setChildrenOf(root, parent.id, ch);
}

export function flattenTree(node: WidgetNode, depth = 0): Array<{ node: WidgetNode; depth: number }> {
  return [{ node, depth }, ...node.children.flatMap(c => flattenTree(c, depth + 1))];
}
