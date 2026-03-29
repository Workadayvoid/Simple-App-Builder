import React, { useMemo } from 'react';

interface PhonePreviewProps {
  code: string;
}

export function PhonePreview({ code }: PhonePreviewProps) {
  const srcDoc = useMemo(() => {
    // We dynamically map React Native components to HTML/React Web to provide a live preview inside the iframe without a bundler
    const match = code.match(/export default function (\w+)/);
    const appComponentName = match ? match[1] : 'App';

    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    body { margin: 0; padding: 0; background: #000; font-family: -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; overflow-x: hidden; }
    #root { width: 100vw; height: 100vh; background: #fff; position: relative; overflow-y: auto; display: flex; flex-direction: column; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
  </style>
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" data-type="module">
    // --- React Native Mocks ---
    const { useState, useEffect } = React;
    
    const StyleSheet = { create: (s) => s };
    
    const View = ({ style, children, ...props }) => (
      <div style={{ display: 'flex', flexDirection: 'column', boxSizing: 'border-box', ...style }} {...props}>
        {children}
      </div>
    );
    
    const SafeAreaView = ({ style, children }) => (
      <div style={{ display: 'flex', flexDirection: 'column', boxSizing: 'border-box', paddingTop: 'env(safe-area-inset-top)', ...style }}>
        {children}
      </div>
    );
    
    const Text = ({ style, children }) => (
      <span style={{ display: 'inline', boxSizing: 'border-box', ...style }}>{children}</span>
    );
    
    const TouchableOpacity = ({ style, onPress, children }) => (
      <div onClick={onPress} style={{ cursor: 'pointer', boxSizing: 'border-box', userSelect: 'none', ...style }}>
        {children}
      </div>
    );
    
    const Image = ({ source, style, resizeMode }) => (
      <img 
        src={source?.uri || source} 
        style={{ boxSizing: 'border-box', objectFit: resizeMode === 'cover' ? 'cover' : 'contain', ...style }} 
        alt="" 
      />
    );
    
    const FlatList = ({ data, renderItem, keyExtractor }) => (
      <View>
        {data?.map((item, index) => renderItem({ item, index }))}
      </View>
    );

    // --- Generated Code ---
    ${code.replace(/import .*/g, '')} // Strip imports since we mocked them

    // --- Render ---
    try {
      const AppCmp = ${appComponentName};
      const root = ReactDOM.createRoot(document.getElementById('root'));
      root.render(React.createElement(AppCmp));
    } catch (e) {
      document.getElementById('root').innerHTML = '<div style="padding:20px; color:red;">Render Error: ' + e.message + '</div>';
    }
  </script>
</body>
</html>
    `;
  }, [code]);

  return (
    <div className="w-full h-full flex items-center justify-center bg-transparent relative">
      {/* Device frame */}
      <div className="relative w-[320px] h-[650px] bg-black rounded-[40px] shadow-[0_0_0_12px_#1e293b,0_20px_40px_rgba(0,0,0,0.6)] border-[4px] border-[#334155] overflow-hidden flex flex-col shrink-0">
        
        {/* Notch */}
        <div className="absolute top-0 inset-x-0 h-[24px] flex justify-center z-10">
          <div className="w-[120px] h-[24px] bg-black rounded-b-[16px]"></div>
        </div>
        
        <iframe
          srcDoc={srcDoc}
          className="w-full h-full border-none bg-white"
          sandbox="allow-scripts allow-same-origin"
          title="React Native Preview"
        />
      </div>
    </div>
  );
}
