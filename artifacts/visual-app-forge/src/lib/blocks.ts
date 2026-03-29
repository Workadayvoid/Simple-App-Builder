import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import { javascriptGenerator } from 'blockly/javascript';

export const TOOLBOX_XML = `
<xml xmlns="https://developers.google.com/blockly/xml">
  <category name="UI Elements" colour="#4285F4">
    <block type="screen_root"><field name="SCREEN_NAME">MyApp</field></block>
    <block type="view_block"><field name="DIRECTION">column</field></block>
    <block type="button_block"><field name="LABEL">Press Me</field><field name="COLOR">#3B82F6</field><field name="TEXT_COLOR">#FFFFFF</field><field name="RADIUS">10</field></block>
    <block type="text_block"><field name="CONTENT">Hello World</field><field name="SIZE">16</field><field name="COLOR">#1f2937</field><field name="WEIGHT">normal</field></block>
    <block type="image_block"><field name="SOURCE">https://picsum.photos/300/200</field><field name="HEIGHT">200</field><field name="RADIUS">12</field></block>
    <block type="flatlist_block"><field name="DATA_VAR">items</field></block>
  </category>
  <category name="Forms" colour="#E91E63">
    <block type="text_input_block"><field name="PLACEHOLDER">Enter text...</field><field name="VAR_NAME">inputValue</field></block>
    <block type="modal_block"><field name="TITLE">Alert</field><field name="MESSAGE">Hello!</field></block>
    <block type="form_block"><field name="SUBMIT_LABEL">Submit</field></block>
    <block type="pressable_block"><field name="SCALE">0.95</field></block>
  </category>
  <category name="Navigation" colour="#9C27B0">
    <block type="stack_navigator"><field name="INITIAL_ROUTE">Home</field></block>
    <block type="tab_navigator"><field name="TAB1">Home</field><field name="TAB2">Profile</field></block>
    <block type="screen_block"><field name="SCREEN_NAME">Home</field></block>
    <block type="navigate_block"><field name="SCREEN">Details</field></block>
  </category>
  <category name="Animations" colour="#FF5722">
    <block type="fade_in_block"><field name="DURATION">500</field></block>
    <block type="slide_in_block"><field name="DIRECTION">left</field><field name="DURATION">400</field></block>
  </category>
  <category name="State &amp; Control" colour="#FF9800">
    <block type="state_block"><field name="VAR_NAME">count</field><field name="INITIAL">0</field></block>
    <block type="effect_block"></block>
    <block type="if_block"><field name="CONDITION">true</field></block>
    <block type="loop_block"><field name="COUNT">3</field></block>
  </category>
  <category name="Data" colour="#34A853">
    <block type="fetch_block"><field name="URL">https://jsonplaceholder.typicode.com/users</field><field name="VAR_NAME">data</field></block>
    <block type="variable_block"><field name="VAR_NAME">myVar</field><field name="VALUE">"value"</field></block>
  </category>
</xml>
`;

// Field definitions for the properties sidebar
export interface FieldDef {
  name: string;
  label: string;
  type: 'text' | 'color' | 'number' | 'select';
  options?: string[][];
}

export const BLOCK_FIELD_DEFS: Record<string, FieldDef[]> = {
  screen_root: [
    { name: 'SCREEN_NAME', label: 'Component Name', type: 'text' },
  ],
  view_block: [
    { name: 'DIRECTION', label: 'Direction', type: 'select', options: [['Vertical', 'column'], ['Horizontal', 'row']] },
  ],
  button_block: [
    { name: 'LABEL', label: 'Button Label', type: 'text' },
    { name: 'COLOR', label: 'Background Color', type: 'color' },
    { name: 'TEXT_COLOR', label: 'Text Color', type: 'color' },
    { name: 'RADIUS', label: 'Border Radius', type: 'number' },
  ],
  text_block: [
    { name: 'CONTENT', label: 'Text Content', type: 'text' },
    { name: 'SIZE', label: 'Font Size', type: 'number' },
    { name: 'COLOR', label: 'Text Color', type: 'color' },
    { name: 'WEIGHT', label: 'Font Weight', type: 'select', options: [['Normal', 'normal'], ['Bold', 'bold'], ['Light', '300'], ['Medium', '500'], ['Semibold', '600']] },
  ],
  image_block: [
    { name: 'SOURCE', label: 'Image URL', type: 'text' },
    { name: 'HEIGHT', label: 'Height (px)', type: 'number' },
    { name: 'RADIUS', label: 'Border Radius', type: 'number' },
  ],
  flatlist_block: [
    { name: 'DATA_VAR', label: 'Data Variable', type: 'text' },
  ],
  text_input_block: [
    { name: 'PLACEHOLDER', label: 'Placeholder', type: 'text' },
    { name: 'VAR_NAME', label: 'State Variable', type: 'text' },
  ],
  modal_block: [
    { name: 'TITLE', label: 'Modal Title', type: 'text' },
    { name: 'MESSAGE', label: 'Message', type: 'text' },
  ],
  form_block: [
    { name: 'SUBMIT_LABEL', label: 'Submit Button Label', type: 'text' },
  ],
  pressable_block: [
    { name: 'SCALE', label: 'Press Scale (0–1)', type: 'text' },
  ],
  stack_navigator: [
    { name: 'INITIAL_ROUTE', label: 'Initial Route', type: 'text' },
  ],
  tab_navigator: [
    { name: 'TAB1', label: 'First Tab Name', type: 'text' },
    { name: 'TAB2', label: 'Second Tab Name', type: 'text' },
  ],
  screen_block: [
    { name: 'SCREEN_NAME', label: 'Screen Name', type: 'text' },
  ],
  navigate_block: [
    { name: 'SCREEN', label: 'Target Screen', type: 'text' },
  ],
  fade_in_block: [
    { name: 'DURATION', label: 'Duration (ms)', type: 'number' },
  ],
  slide_in_block: [
    { name: 'DIRECTION', label: 'Direction', type: 'select', options: [['From Left', 'left'], ['From Right', 'right'], ['From Bottom', 'bottom'], ['From Top', 'top']] },
    { name: 'DURATION', label: 'Duration (ms)', type: 'number' },
  ],
  state_block: [
    { name: 'VAR_NAME', label: 'Variable Name', type: 'text' },
    { name: 'INITIAL', label: 'Initial Value', type: 'text' },
  ],
  if_block: [
    { name: 'CONDITION', label: 'Condition', type: 'text' },
  ],
  loop_block: [
    { name: 'COUNT', label: 'Repeat Count', type: 'number' },
  ],
  fetch_block: [
    { name: 'URL', label: 'API URL', type: 'text' },
    { name: 'VAR_NAME', label: 'Data Variable', type: 'text' },
  ],
  variable_block: [
    { name: 'VAR_NAME', label: 'Variable Name', type: 'text' },
    { name: 'VALUE', label: 'Value', type: 'text' },
  ],
};

export const BLOCK_LABELS: Record<string, string> = {
  screen_root: 'Screen Root',
  view_block: 'View Container',
  button_block: 'Button',
  text_block: 'Text',
  image_block: 'Image',
  flatlist_block: 'List (FlatList)',
  text_input_block: 'Text Input',
  modal_block: 'Modal',
  form_block: 'Form',
  pressable_block: 'Pressable',
  stack_navigator: 'Stack Navigator',
  tab_navigator: 'Tab Navigator',
  screen_block: 'Screen',
  navigate_block: 'Navigate To',
  fade_in_block: 'Fade In',
  slide_in_block: 'Slide In',
  state_block: 'State (useState)',
  effect_block: 'On Load (useEffect)',
  if_block: 'If Condition',
  loop_block: 'Loop',
  fetch_block: 'Fetch Data',
  variable_block: 'Set Variable',
};

let blocksInitialized = false;

export function initBlocks() {
  if (blocksInitialized) return;
  blocksInitialized = true;

  // ── UI Elements ──────────────────────────────────────────────────
  Blockly.Blocks['screen_root'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("📱 Screen Root")
          .appendField(new Blockly.FieldTextInput("App"), "SCREEN_NAME");
      this.appendStatementInput("CHILDREN").setCheck(null);
      this.setColour('#4285F4');
      this.setTooltip("Root screen component.");
    }
  };

  Blockly.Blocks['view_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("▭ View")
          .appendField(new Blockly.FieldDropdown([["Vertical","column"], ["Horizontal","row"]]), "DIRECTION");
      this.appendStatementInput("CHILDREN").setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  Blockly.Blocks['button_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("🔘 Button")
          .appendField(new Blockly.FieldTextInput("Press Me"), "LABEL");
      this.appendDummyInput()
          .appendField("BG Color")
          .appendField(new Blockly.FieldTextInput("#3B82F6"), "COLOR")
          .appendField("Text Color")
          .appendField(new Blockly.FieldTextInput("#FFFFFF"), "TEXT_COLOR");
      this.appendDummyInput()
          .appendField("Radius")
          .appendField(new Blockly.FieldTextInput("10"), "RADIUS");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  Blockly.Blocks['text_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("T Text")
          .appendField(new Blockly.FieldTextInput("Hello World"), "CONTENT");
      this.appendDummyInput()
          .appendField("Size")
          .appendField(new Blockly.FieldTextInput("16"), "SIZE")
          .appendField("Color")
          .appendField(new Blockly.FieldTextInput("#1f2937"), "COLOR")
          .appendField("Weight")
          .appendField(new Blockly.FieldDropdown([["Normal","normal"],["Bold","bold"],["Light","300"],["Medium","500"]]), "WEIGHT");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  Blockly.Blocks['image_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("🖼 Image")
          .appendField(new Blockly.FieldTextInput("https://picsum.photos/300/200"), "SOURCE");
      this.appendDummyInput()
          .appendField("Height")
          .appendField(new Blockly.FieldTextInput("200"), "HEIGHT")
          .appendField("Radius")
          .appendField(new Blockly.FieldTextInput("12"), "RADIUS");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  Blockly.Blocks['flatlist_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("📋 List  data:")
          .appendField(new Blockly.FieldTextInput("items"), "DATA_VAR");
      this.appendStatementInput("ITEM_RENDER").setCheck(null).appendField("render item");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  // ── Forms ─────────────────────────────────────────────────────────
  Blockly.Blocks['text_input_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("✏️ TextInput")
          .appendField("placeholder:")
          .appendField(new Blockly.FieldTextInput("Enter text..."), "PLACEHOLDER");
      this.appendDummyInput()
          .appendField("state var:")
          .appendField(new Blockly.FieldTextInput("inputValue"), "VAR_NAME");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#E91E63');
    }
  };

  Blockly.Blocks['modal_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("💬 Modal title:")
          .appendField(new Blockly.FieldTextInput("Alert"), "TITLE");
      this.appendDummyInput()
          .appendField("message:")
          .appendField(new Blockly.FieldTextInput("Hello!"), "MESSAGE");
      this.appendStatementInput("CONTENT").setCheck(null).appendField("content");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#E91E63');
    }
  };

  Blockly.Blocks['form_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("📝 Form  submit label:")
          .appendField(new Blockly.FieldTextInput("Submit"), "SUBMIT_LABEL");
      this.appendStatementInput("FIELDS").setCheck(null).appendField("fields");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#E91E63');
    }
  };

  Blockly.Blocks['pressable_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("👆 Pressable  scale:")
          .appendField(new Blockly.FieldTextInput("0.95"), "SCALE");
      this.appendStatementInput("CHILDREN").setCheck(null).appendField("content");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#E91E63');
    }
  };

  // ── Navigation ────────────────────────────────────────────────────
  Blockly.Blocks['stack_navigator'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("🗺 Stack Navigator  initial:")
          .appendField(new Blockly.FieldTextInput("Home"), "INITIAL_ROUTE");
      this.appendStatementInput("SCREENS").setCheck(null).appendField("screens");
      this.setColour('#9C27B0');
      this.setTooltip("React Navigation Stack Navigator");
    }
  };

  Blockly.Blocks['tab_navigator'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("📑 Tab Navigator");
      this.appendDummyInput()
          .appendField("Tab 1:")
          .appendField(new Blockly.FieldTextInput("Home"), "TAB1")
          .appendField("Tab 2:")
          .appendField(new Blockly.FieldTextInput("Profile"), "TAB2");
      this.setColour('#9C27B0');
    }
  };

  Blockly.Blocks['screen_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("🖥 Screen:")
          .appendField(new Blockly.FieldTextInput("Home"), "SCREEN_NAME");
      this.appendStatementInput("CONTENT").setCheck(null).appendField("content");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#9C27B0');
    }
  };

  Blockly.Blocks['navigate_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("➡️ Navigate to:")
          .appendField(new Blockly.FieldTextInput("Details"), "SCREEN");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#9C27B0');
    }
  };

  // ── Animations ────────────────────────────────────────────────────
  Blockly.Blocks['fade_in_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("✨ Fade In  duration:")
          .appendField(new Blockly.FieldTextInput("500"), "DURATION")
          .appendField("ms");
      this.appendStatementInput("CHILDREN").setCheck(null).appendField("content");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF5722');
    }
  };

  Blockly.Blocks['slide_in_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("↔️ Slide In from")
          .appendField(new Blockly.FieldDropdown([["Left","left"],["Right","right"],["Bottom","bottom"],["Top","top"]]), "DIRECTION");
      this.appendDummyInput()
          .appendField("duration:")
          .appendField(new Blockly.FieldTextInput("400"), "DURATION")
          .appendField("ms");
      this.appendStatementInput("CHILDREN").setCheck(null).appendField("content");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF5722');
    }
  };

  // ── State & Control ───────────────────────────────────────────────
  Blockly.Blocks['state_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("⚡ State")
          .appendField(new Blockly.FieldTextInput("count"), "VAR_NAME")
          .appendField("= ")
          .appendField(new Blockly.FieldTextInput("0"), "INITIAL");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF9800');
    }
  };

  Blockly.Blocks['effect_block'] = {
    init: function() {
      this.appendDummyInput().appendField("🔄 On Load (useEffect)");
      this.appendStatementInput("STATEMENTS").setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF9800');
    }
  };

  Blockly.Blocks['if_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("❓ If")
          .appendField(new Blockly.FieldTextInput("true"), "CONDITION");
      this.appendStatementInput("THEN").setCheck(null).appendField("then");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF9800');
    }
  };

  Blockly.Blocks['loop_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("🔁 Repeat")
          .appendField(new Blockly.FieldTextInput("3"), "COUNT")
          .appendField("times");
      this.appendStatementInput("DO").setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF9800');
    }
  };

  // ── Data ──────────────────────────────────────────────────────────
  Blockly.Blocks['fetch_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("🌐 Fetch")
          .appendField(new Blockly.FieldTextInput("https://api.example.com/data"), "URL");
      this.appendDummyInput()
          .appendField("→ save as:")
          .appendField(new Blockly.FieldTextInput("data"), "VAR_NAME");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#34A853');
    }
  };

  Blockly.Blocks['variable_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("📦 Set")
          .appendField(new Blockly.FieldTextInput("myVar"), "VAR_NAME")
          .appendField("=")
          .appendField(new Blockly.FieldTextInput("\"value\""), "VALUE");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#34A853');
    }
  };

  // ── CODE GENERATORS ───────────────────────────────────────────────

  javascriptGenerator.forBlock['screen_root'] = function(block: any) {
    const screenName = block.getFieldValue('SCREEN_NAME');
    const children = javascriptGenerator.statementToCode(block, 'CHILDREN') || '        {/* Drop blocks here */}\n';
    return `export default function ${screenName}() {\n  return (\n    <SafeAreaView style={{flex: 1, backgroundColor: '#f9fafb'}}>\n      <View style={{flex: 1, padding: 16}}>\n${children}      </View>\n    </SafeAreaView>\n  );\n}\n`;
  };

  javascriptGenerator.forBlock['view_block'] = function(block: any) {
    const direction = block.getFieldValue('DIRECTION');
    const children = javascriptGenerator.statementToCode(block, 'CHILDREN');
    return `        <View style={{flexDirection: '${direction}', gap: 8, marginBottom: 12}}>\n${children}        </View>\n`;
  };

  javascriptGenerator.forBlock['button_block'] = function(block: any) {
    const label = block.getFieldValue('LABEL');
    const color = block.getFieldValue('COLOR');
    const textColor = block.getFieldValue('TEXT_COLOR') || '#FFFFFF';
    const radius = block.getFieldValue('RADIUS') || '10';
    return `        <TouchableOpacity onPress={() => {}} style={{backgroundColor: '${color}', paddingVertical: 14, paddingHorizontal: 20, borderRadius: ${radius}, alignItems: 'center', marginVertical: 6, elevation: 2}}>\n          <Text style={{color: '${textColor}', fontWeight: 'bold', fontSize: 16}}>${label}</Text>\n        </TouchableOpacity>\n`;
  };

  javascriptGenerator.forBlock['text_block'] = function(block: any) {
    const content = block.getFieldValue('CONTENT');
    const size = block.getFieldValue('SIZE') || '16';
    const color = block.getFieldValue('COLOR') || '#1f2937';
    const weight = block.getFieldValue('WEIGHT') || 'normal';
    return `        <Text style={{fontSize: ${size}, color: '${color}', fontWeight: '${weight}', marginBottom: 8}}>${content}</Text>\n`;
  };

  javascriptGenerator.forBlock['image_block'] = function(block: any) {
    const source = block.getFieldValue('SOURCE');
    const height = block.getFieldValue('HEIGHT') || '200';
    const radius = block.getFieldValue('RADIUS') || '12';
    return `        <Image source={{uri: '${source}'}} style={{width: '100%', height: ${height}, borderRadius: ${radius}, marginBottom: 12, backgroundColor: '#e5e7eb'}} resizeMode="cover" />\n`;
  };

  javascriptGenerator.forBlock['flatlist_block'] = function(block: any) {
    const dataVar = block.getFieldValue('DATA_VAR');
    const itemRender = javascriptGenerator.statementToCode(block, 'ITEM_RENDER');
    return `        <FlatList\n          data={${dataVar} || [1, 2, 3]}\n          keyExtractor={(item, index) => index.toString()}\n          renderItem={({item, index}) => (\n            <View style={{padding: 12, backgroundColor: '#ffffff', borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#e5e7eb'}}>\n${itemRender || `              <Text>Item {index}</Text>\n`}            </View>\n          )}\n        />\n`;
  };

  // Forms
  javascriptGenerator.forBlock['text_input_block'] = function(block: any) {
    const placeholder = block.getFieldValue('PLACEHOLDER');
    const varName = block.getFieldValue('VAR_NAME');
    return `        <TextInput\n          placeholder="${placeholder}"\n          value={${varName}}\n          onChangeText={(text) => set${varName.charAt(0).toUpperCase() + varName.slice(1)}(text)}\n          style={{borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, marginBottom: 12, backgroundColor: '#fff'}}\n        />\n`;
  };

  javascriptGenerator.forBlock['modal_block'] = function(block: any) {
    const title = block.getFieldValue('TITLE');
    const message = block.getFieldValue('MESSAGE');
    const content = javascriptGenerator.statementToCode(block, 'CONTENT');
    return `        <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>\n          <View style={{flex:1, justifyContent:'center', alignItems:'center', backgroundColor:'rgba(0,0,0,0.5)'}}>\n            <View style={{backgroundColor:'#fff', borderRadius:16, padding:24, width:'85%'}}>\n              <Text style={{fontSize:18, fontWeight:'bold', marginBottom:8}}>${title}</Text>\n              <Text style={{color:'#6b7280', marginBottom:16}}>${message}</Text>\n${content}              <TouchableOpacity onPress={() => setModalVisible(false)} style={{backgroundColor:'#3B82F6', borderRadius:8, paddingVertical:10, alignItems:'center'}}>\n                <Text style={{color:'#fff', fontWeight:'bold'}}>Close</Text>\n              </TouchableOpacity>\n            </View>\n          </View>\n        </Modal>\n`;
  };

  javascriptGenerator.forBlock['form_block'] = function(block: any) {
    const submitLabel = block.getFieldValue('SUBMIT_LABEL');
    const fields = javascriptGenerator.statementToCode(block, 'FIELDS');
    return `        <View style={{backgroundColor:'#fff', borderRadius:12, padding:16, marginBottom:16, borderWidth:1, borderColor:'#e5e7eb'}}>\n${fields}          <TouchableOpacity onPress={() => {}} style={{backgroundColor:'#3B82F6', borderRadius:8, paddingVertical:12, alignItems:'center', marginTop:8}}>\n            <Text style={{color:'#fff', fontWeight:'bold', fontSize:16}}>${submitLabel}</Text>\n          </TouchableOpacity>\n        </View>\n`;
  };

  javascriptGenerator.forBlock['pressable_block'] = function(block: any) {
    const scale = block.getFieldValue('SCALE') || '0.95';
    const children = javascriptGenerator.statementToCode(block, 'CHILDREN');
    return `        <Pressable onPress={() => {}} style={({pressed}) => [{transform: [{scale: pressed ? ${scale} : 1}]}]}>\n${children}        </Pressable>\n`;
  };

  // Navigation
  javascriptGenerator.forBlock['stack_navigator'] = function(block: any) {
    const initialRoute = block.getFieldValue('INITIAL_ROUTE');
    const screens = javascriptGenerator.statementToCode(block, 'SCREENS');
    return `// Stack Navigator (requires @react-navigation/native + @react-navigation/stack)\n// import { NavigationContainer } from '@react-navigation/native';\n// import { createStackNavigator } from '@react-navigation/stack';\n// const Stack = createStackNavigator();\nexport default function ${initialRoute}App() {\n  return (\n    <NavigationContainer>\n      <Stack.Navigator initialRouteName="${initialRoute}">\n${screens || `        // Add Screen blocks here\n`}      </Stack.Navigator>\n    </NavigationContainer>\n  );\n}\n`;
  };

  javascriptGenerator.forBlock['tab_navigator'] = function(block: any) {
    const tab1 = block.getFieldValue('TAB1');
    const tab2 = block.getFieldValue('TAB2');
    return `// Tab Navigator (requires @react-navigation/bottom-tabs)\n// const Tab = createBottomTabNavigator();\n        <Tab.Navigator>\n          <Tab.Screen name="${tab1}" component={${tab1}Screen} />\n          <Tab.Screen name="${tab2}" component={${tab2}Screen} />\n        </Tab.Navigator>\n`;
  };

  javascriptGenerator.forBlock['screen_block'] = function(block: any) {
    const name = block.getFieldValue('SCREEN_NAME');
    const content = javascriptGenerator.statementToCode(block, 'CONTENT');
    return `        <Stack.Screen name="${name}" component={() => (\n          <SafeAreaView style={{flex:1, padding:16}}>\n${content || `            <Text>${name} Screen</Text>\n`}          </SafeAreaView>\n        )} />\n`;
  };

  javascriptGenerator.forBlock['navigate_block'] = function(block: any) {
    const screen = block.getFieldValue('SCREEN');
    return `        {/* navigation.navigate('${screen}') */}\n        <TouchableOpacity onPress={() => navigation.navigate('${screen}')} style={{padding:12, backgroundColor:'#e0e7ff', borderRadius:8, marginBottom:8}}>\n          <Text style={{color:'#4338ca', fontWeight:'600'}}>→ Go to ${screen}</Text>\n        </TouchableOpacity>\n`;
  };

  // Animations
  javascriptGenerator.forBlock['fade_in_block'] = function(block: any) {
    const duration = block.getFieldValue('DURATION') || '500';
    const children = javascriptGenerator.statementToCode(block, 'CHILDREN');
    return `        <Animated.View style={{opacity: fadeAnim}}>\n          {/* Fade in over ${duration}ms: useEffect(() => { Animated.timing(fadeAnim, { toValue:1, duration:${duration}, useNativeDriver:true }).start(); }, []) */}\n${children}        </Animated.View>\n`;
  };

  javascriptGenerator.forBlock['slide_in_block'] = function(block: any) {
    const direction = block.getFieldValue('DIRECTION') || 'left';
    const duration = block.getFieldValue('DURATION') || '400';
    const children = javascriptGenerator.statementToCode(block, 'CHILDREN');
    const axis = (direction === 'left' || direction === 'right') ? 'X' : 'Y';
    const startVal = (direction === 'left' || direction === 'top') ? '-100' : '100';
    return `        <Animated.View style={{transform: [{translate${axis}: slideAnim}]}}>\n          {/* Slide in from ${direction} over ${duration}ms: useEffect(() => { Animated.timing(slideAnim, { toValue:0, duration:${duration}, useNativeDriver:true }).start(); }, []) */}\n          {/* Initial: const slideAnim = useRef(new Animated.Value(${startVal})).current; */}\n${children}        </Animated.View>\n`;
  };

  // Control
  javascriptGenerator.forBlock['state_block'] = function(block: any) {
    const varName = block.getFieldValue('VAR_NAME');
    const initial = block.getFieldValue('INITIAL');
    return `        {/* const [${varName}, set${varName.charAt(0).toUpperCase() + varName.slice(1)}] = useState(${initial}) */}\n`;
  };

  javascriptGenerator.forBlock['effect_block'] = function(block: any) {
    const stats = javascriptGenerator.statementToCode(block, 'STATEMENTS');
    return `        {/* useEffect(() => {\n${stats}        }, []) */}\n`;
  };

  javascriptGenerator.forBlock['if_block'] = function(block: any) {
    const condition = block.getFieldValue('CONDITION');
    const then = javascriptGenerator.statementToCode(block, 'THEN');
    return `        {${condition} ? (\n          <View>\n${then}          </View>\n        ) : null}\n`;
  };

  javascriptGenerator.forBlock['loop_block'] = function(block: any) {
    const count = block.getFieldValue('COUNT');
    const doCode = javascriptGenerator.statementToCode(block, 'DO');
    return `        {Array.from({length: ${count}}).map((_, i) => (\n          <View key={i}>\n${doCode}          </View>\n        ))}\n`;
  };

  // Data
  javascriptGenerator.forBlock['fetch_block'] = function(block: any) {
    const url = block.getFieldValue('URL');
    const varName = block.getFieldValue('VAR_NAME');
    return `        {/* useEffect(() => { fetch('${url}').then(r => r.json()).then(d => set${varName.charAt(0).toUpperCase() + varName.slice(1)}(d)); }, []) */}\n`;
  };

  javascriptGenerator.forBlock['variable_block'] = function(block: any) {
    const name = block.getFieldValue('VAR_NAME');
    const val = block.getFieldValue('VALUE');
    return `        {/* const ${name} = ${val}; */}\n`;
  };
}

export function generateReactNativeCode(workspace: Blockly.Workspace): string {
  const codeBody = javascriptGenerator.workspaceToCode(workspace);

  if (!codeBody.includes('export default function')) {
    return `import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, Pressable, Image, FlatList, TextInput, Modal, Animated, StyleSheet } from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#f9fafb'}}>
      <View style={{flex: 1, padding: 16}}>
${codeBody || '        <Text style={{textAlign:"center", marginTop: 40, color: "#6b7280", fontSize: 16}}>\\nDrag blocks to build your app →</Text>'}
      </View>
    </SafeAreaView>
  );
}
`;
  }

  return `import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, Pressable, Image, FlatList, TextInput, Modal, Animated, StyleSheet } from 'react-native';

${codeBody}`;
}
