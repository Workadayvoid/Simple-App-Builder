import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import { javascriptGenerator } from 'blockly/javascript';

// Toolbox XML definition
export const TOOLBOX_XML = `
<xml xmlns="https://developers.google.com/blockly/xml">
  <category name="UI Elements" colour="#4285F4">
    <block type="screen_root"><field name="SCREEN_NAME">MyApp</field></block>
    <block type="view_block"><field name="DIRECTION">column</field></block>
    <block type="button_block"><field name="LABEL">Press Me</field><field name="COLOR">#3B82F6</field></block>
    <block type="text_block"><field name="CONTENT">Hello World</field></block>
    <block type="image_block"><field name="SOURCE">https://picsum.photos/200</field></block>
    <block type="flatlist_block"><field name="DATA_VAR">items</field></block>
  </category>
  <category name="State & Control" colour="#FF9800">
    <block type="state_block"><field name="VAR_NAME">count</field><field name="INITIAL">0</field></block>
    <block type="effect_block"></block>
    <block type="if_block"></block>
    <block type="loop_block"><field name="COUNT">3</field></block>
  </category>
  <category name="Data" colour="#34A853">
    <block type="fetch_block"><field name="URL">https://jsonplaceholder.typicode.com/users</field><field name="VAR_NAME">data</field></block>
    <block type="variable_block"><field name="VAR_NAME">myVar</field><field name="VALUE">"value"</field></block>
  </category>
</xml>
`;

let blocksInitialized = false;

export function initBlocks() {
  if (blocksInitialized) return;
  blocksInitialized = true;

  // 1. UI Blocks
  Blockly.Blocks['screen_root'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("Screen Root")
          .appendField(new Blockly.FieldTextInput("App"), "SCREEN_NAME");
      this.appendStatementInput("CHILDREN").setCheck(null);
      this.setColour('#4285F4');
      this.setTooltip("The root container of your screen.");
    }
  };

  Blockly.Blocks['view_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("View (Direction:")
          .appendField(new Blockly.FieldDropdown([["Vertical","column"], ["Horizontal","row"]]), "DIRECTION")
          .appendField(")");
      this.appendStatementInput("CHILDREN").setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  Blockly.Blocks['button_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("Button")
          .appendField(new Blockly.FieldTextInput("Press Me"), "LABEL")
          .appendField("Color:")
          .appendField(new Blockly.FieldTextInput("#3B82F6"), "COLOR");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  Blockly.Blocks['text_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("Text")
          .appendField(new Blockly.FieldTextInput("Hello World"), "CONTENT");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  Blockly.Blocks['image_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("Image URL")
          .appendField(new Blockly.FieldTextInput("https://picsum.photos/200"), "SOURCE");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  Blockly.Blocks['flatlist_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("List (data:")
          .appendField(new Blockly.FieldTextInput("items"), "DATA_VAR")
          .appendField(")");
      this.appendStatementInput("ITEM_RENDER").setCheck(null).appendField("render item");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4285F4');
    }
  };

  // 2. Control Blocks
  Blockly.Blocks['state_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("State")
          .appendField(new Blockly.FieldTextInput("count"), "VAR_NAME")
          .appendField("Initial:")
          .appendField(new Blockly.FieldTextInput("0"), "INITIAL");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF9800');
    }
  };

  Blockly.Blocks['effect_block'] = {
    init: function() {
      this.appendDummyInput().appendField("On Load (Effect)");
      this.appendStatementInput("STATEMENTS").setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF9800');
    }
  };

  Blockly.Blocks['if_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("If")
          .appendField(new Blockly.FieldTextInput("true"), "CONDITION");
      this.appendStatementInput("THEN").setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF9800');
    }
  };

  Blockly.Blocks['loop_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("Repeat")
          .appendField(new Blockly.FieldTextInput("3"), "COUNT")
          .appendField("times");
      this.appendStatementInput("DO").setCheck(null);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF9800');
    }
  };

  // 3. Data Blocks
  Blockly.Blocks['fetch_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("Fetch")
          .appendField(new Blockly.FieldTextInput("https://api..."), "URL")
          .appendField("->")
          .appendField(new Blockly.FieldTextInput("data"), "VAR_NAME");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#34A853');
    }
  };

  Blockly.Blocks['variable_block'] = {
    init: function() {
      this.appendDummyInput()
          .appendField("Set")
          .appendField(new Blockly.FieldTextInput("myVar"), "VAR_NAME")
          .appendField("=")
          .appendField(new Blockly.FieldTextInput("value"), "VALUE");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#34A853');
    }
  };

  // GENERATORS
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
    return `        <TouchableOpacity style={{backgroundColor: '${color}', paddingVertical: 14, paddingHorizontal: 20, borderRadius: 10, alignItems: 'center', marginVertical: 6, shadowColor: '#000', shadowOffset: {width:0, height:2}, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2}}>\n          <Text style={{color: 'white', fontWeight: 'bold', fontSize: 16}}>${label}</Text>\n        </TouchableOpacity>\n`;
  };

  javascriptGenerator.forBlock['text_block'] = function(block: any) {
    const content = block.getFieldValue('CONTENT');
    return `        <Text style={{fontSize: 16, color: '#1f2937', marginBottom: 8}}>${content}</Text>\n`;
  };

  javascriptGenerator.forBlock['image_block'] = function(block: any) {
    const source = block.getFieldValue('SOURCE');
    return `        <Image source={{uri: '${source}'}} style={{width: '100%', height: 200, borderRadius: 12, marginBottom: 12, backgroundColor: '#e5e7eb'}} resizeMode="cover" />\n`;
  };

  javascriptGenerator.forBlock['flatlist_block'] = function(block: any) {
    const dataVar = block.getFieldValue('DATA_VAR');
    const itemRender = javascriptGenerator.statementToCode(block, 'ITEM_RENDER');
    return `        <FlatList\n          data={${dataVar} || [1, 2, 3]}\n          keyExtractor={(item, index) => index.toString()}\n          renderItem={({item, index}) => (\n            <View style={{padding: 12, backgroundColor: '#ffffff', borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#e5e7eb'}}>\n${itemRender || `              <Text>Item {index}</Text>\n`}            </View>\n          )}\n        />\n`;
  };

  // State/Control mappings output raw text for the React Native generator since they map to hooks/logic
  // For a truly visual builder, you'd insert these inside the component body, before the return.
  // In our simplified preview, we inject hook mocks if placed incorrectly, but let's assume they map to views for simplicity if placed in UI tree.
  javascriptGenerator.forBlock['state_block'] = function(block: any) {
    const varName = block.getFieldValue('VAR_NAME');
    const initial = block.getFieldValue('INITIAL');
    return `        {/* State: const [${varName}, set${varName.charAt(0).toUpperCase() + varName.slice(1)}] = useState(${initial}) */}\n`;
  };

  javascriptGenerator.forBlock['effect_block'] = function(block: any) {
    const stats = javascriptGenerator.statementToCode(block, 'STATEMENTS');
    return `        {/* useEffect(() => { \n${stats}        }, []) */}\n`;
  };
  
  javascriptGenerator.forBlock['if_block'] = function(block: any) {
    const condition = block.getFieldValue('CONDITION');
    const then = javascriptGenerator.statementToCode(block, 'THEN');
    return `        { ${condition} ? (\n          <View>\n${then}          </View>\n        ) : null }\n`;
  };
  
  javascriptGenerator.forBlock['loop_block'] = function(block: any) {
    const count = block.getFieldValue('COUNT');
    const doCode = javascriptGenerator.statementToCode(block, 'DO');
    return `        { Array.from({length: ${count}}).map((_, i) => (\n          <View key={i}>\n${doCode}          </View>\n        )) }\n`;
  };

  javascriptGenerator.forBlock['fetch_block'] = function(block: any) {
    const url = block.getFieldValue('URL');
    return `        {/* Fetch data from ${url} */}\n`;
  };

  javascriptGenerator.forBlock['variable_block'] = function(block: any) {
    const name = block.getFieldValue('VAR_NAME');
    const val = block.getFieldValue('VALUE');
    return `        {/* let ${name} = ${val}; */}\n`;
  };
}

export function generateReactNativeCode(workspace: Blockly.Workspace): string {
  const codeBody = javascriptGenerator.workspaceToCode(workspace);
  
  // Extract just the Screen Roots, wrap anything else in a default
  if (!codeBody.includes('export default function')) {
    return `import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, Image, FlatList, StyleSheet } from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#f9fafb'}}>
      <View style={{flex: 1, padding: 16}}>
${codeBody || '        <Text style={{textAlign:"center", marginTop: 40, color: "#6b7280"}}>Drag blocks to build your app</Text>'}
      </View>
    </SafeAreaView>
  );
}
`;
  }

  return `import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, Image, FlatList, StyleSheet } from 'react-native';

${codeBody}`;
}
