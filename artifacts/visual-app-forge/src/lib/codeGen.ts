import type { WidgetNode, AppDesign, WidgetProps } from './widgetTree';

function ind(n: number) { return '  '.repeat(n); }

function styleObj(p: WidgetProps, extras: Record<string, any> = {}): string {
  const s: Record<string, any> = { ...extras };
  if (p.flex !== undefined) s.flex = p.flex;
  if (p.flexDirection) s.flexDirection = `'${p.flexDirection}'`;
  if (p.alignItems) s.alignItems = `'${p.alignItems}'`;
  if (p.justifyContent) s.justifyContent = `'${p.justifyContent}'`;
  if (p.gap !== undefined) s.gap = p.gap;
  if (p.padding !== undefined) s.padding = p.padding;
  if (p.paddingHorizontal !== undefined) s.paddingHorizontal = p.paddingHorizontal;
  if (p.paddingVertical !== undefined) s.paddingVertical = p.paddingVertical;
  if (p.margin !== undefined) s.margin = p.margin;
  if (p.marginBottom !== undefined) s.marginBottom = p.marginBottom;
  if (p.marginVertical !== undefined) s.marginVertical = p.marginVertical;
  if (p.backgroundColor) s.backgroundColor = `'${p.backgroundColor}'`;
  if (p.borderRadius !== undefined) s.borderRadius = p.borderRadius;
  if (p.borderWidth !== undefined) s.borderWidth = p.borderWidth;
  if (p.borderColor) s.borderColor = `'${p.borderColor}'`;
  if (p.opacity !== undefined) s.opacity = p.opacity;
  if (p.elevation !== undefined) {
    s.elevation = p.elevation;
    s.shadowColor = "'#000'";
    s.shadowOffset = '{width: 0, height: 2}';
    s.shadowOpacity = 0.1;
    s.shadowRadius = 4;
  }
  if ((p as any).height !== undefined && typeof (p as any).height === 'number') s.height = (p as any).height;
  if ((p as any).width !== undefined && typeof (p as any).width === 'number') s.width = (p as any).width;

  const parts = Object.entries(s).map(([k, v]) => {
    if (typeof v === 'string' && v.startsWith('{')) return `${k}: ${v}`;
    if (typeof v === 'string' && v.startsWith("'")) return `${k}: ${v}`;
    if (typeof v === 'number' || typeof v === 'boolean') return `${k}: ${v}`;
    return `${k}: '${v}'`;
  });
  return `{{${parts.join(', ')}}}`;
}

function genWidget(node: WidgetNode, depth: number): string {
  const p = node.props;
  const i = ind(depth);
  const children = node.children.map(c => genWidget(c, depth + 1)).join('\n');

  switch (node.type) {
    case 'screen':
      return `${i}<SafeAreaView style={{flex: 1, backgroundColor: '${p.backgroundColor ?? '#f9fafb'}'}}>
${i}  <ScrollView contentContainerStyle={{padding: ${p.padding ?? 16}, gap: ${p.gap ?? 8}}}>
${children || `${i}    {/* Add widgets from the palette */}`}
${i}  </ScrollView>
${i}</SafeAreaView>`;

    case 'column':
    case 'container': {
      const style = styleObj({ ...p, flexDirection: 'column' });
      return `${i}<View style=${style}>
${children}
${i}</View>`;
    }

    case 'row': {
      const style = styleObj({ ...p, flexDirection: 'row' });
      return `${i}<View style=${style}>
${children}
${i}</View>`;
    }

    case 'card': {
      const style = styleObj(p);
      return `${i}<View style=${style}>
${children}
${i}</View>`;
    }

    case 'scrollview':
      return `${i}<ScrollView style={{flex: ${p.flex ?? 1}}} contentContainerStyle={{padding: ${p.padding ?? 0}, gap: 8}}>
${children}
${i}</ScrollView>`;

    case 'button':
      return `${i}<TouchableOpacity onPress={() => {}} style={{backgroundColor: '${p.buttonColor ?? '#3B82F6'}', padding: ${p.padding ?? 14}, borderRadius: ${p.borderRadius ?? 8}, alignItems: 'center', marginBottom: ${p.marginBottom ?? 8}}}>
${i}  <Text style={{color: '${p.textColor ?? '#ffffff'}', fontWeight: 'bold', fontSize: 16}}>${p.label ?? 'Button'}</Text>
${i}</TouchableOpacity>`;

    case 'text':
      return `${i}<Text style={{fontSize: ${p.fontSize ?? 16}, color: '${p.color ?? '#1f2937'}', fontWeight: '${p.fontWeight ?? 'normal'}', textAlign: '${p.textAlign ?? 'left'}', marginBottom: ${p.marginBottom ?? 0}}}>${p.text ?? 'Text'}</Text>`;

    case 'image':
      return `${i}<Image source={{uri: '${p.source ?? 'https://picsum.photos/300/200'}'}} style={{width: '100%', height: ${(p as any).height ?? 160}, borderRadius: ${p.borderRadius ?? 12}, marginBottom: ${p.marginBottom ?? 12}}} resizeMode="${p.resizeMode ?? 'cover'}" />`;

    case 'textinput': {
      const v = p.stateVar ?? 'value';
      const setter = `set${v.charAt(0).toUpperCase()}${v.slice(1)}`;
      return `${i}<TextInput
${i}  placeholder="${p.placeholder ?? 'Enter text...'}"
${i}  value={${v}}
${i}  onChangeText={(t) => ${setter}(t)}
${i}  style={{borderWidth: ${p.borderWidth ?? 1}, borderColor: '${p.borderColor ?? '#d1d5db'}', borderRadius: ${p.borderRadius ?? 8}, padding: ${p.padding ?? 12}, fontSize: 16, marginBottom: ${p.marginBottom ?? 12}, backgroundColor: '${p.backgroundColor ?? '#ffffff'}'}}
${i}/>`;
    }

    case 'listview':
      return `${i}<FlatList
${i}  data={${p.dataVar ?? 'items'} ?? [{id: '1'}, {id: '2'}, {id: '3'}]}
${i}  keyExtractor={(item, i) => item.id?.toString() ?? String(i)}
${i}  style={{flex: 1}}
${i}  contentContainerStyle={{gap: ${p.gap ?? 8}}}
${i}  renderItem={({item, index}) => (
${children || `${i}    <View style={{padding: 12, backgroundColor: '#fff', borderRadius: 8}}>\n${i}      <Text>Item {index + 1}</Text>\n${i}    </View>`}
${i}  )}
${i}/>`;

    case 'spacer':
      return `${i}<View style={{flex: 1}} />`;

    case 'divider':
      return `${i}<View style={{height: 1, backgroundColor: '${p.backgroundColor ?? '#e5e7eb'}', marginVertical: ${p.marginVertical ?? 8}}} />`;

    default:
      return `${i}{/* ${node.type} */}`;
  }
}

export function generateRNCode(design: AppDesign): string {
  if (!design.pages.length) return '// No pages';

  const header = `import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, Image, FlatList, TextInput, ScrollView, StyleSheet } from 'react-native';`;

  if (design.pages.length === 1) {
    const pg = design.pages[0];
    const safeName = pg.name.replace(/[^a-zA-Z0-9]/g, '');
    return `${header}

export default function ${safeName || 'App'}() {
  return (
${genWidget(pg.root, 2)}
  );
}
`;
  }

  const components = design.pages.map(pg => {
    const safeName = pg.name.replace(/[^a-zA-Z0-9]/g, '');
    return `function ${safeName}Screen() {
  return (
${genWidget(pg.root, 2)}
  );
}`;
  }).join('\n\n');

  return `${header}
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

${components}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="${design.pages[0].name.replace(/[^a-zA-Z0-9]/g, '')}">
${design.pages.map(pg => {
  const n = pg.name.replace(/[^a-zA-Z0-9]/g, '');
  return `        <Stack.Screen name="${n}" component={${n}Screen} />`;
}).join('\n')}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
`;
}
