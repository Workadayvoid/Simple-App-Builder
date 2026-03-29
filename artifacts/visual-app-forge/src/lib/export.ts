import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export async function exportToExpo(projectName: string, code: string) {
  const zip = new JSZip();
  const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  // App.tsx
  zip.file("App.tsx", code);

  // package.json
  zip.file("package.json", JSON.stringify({
    name: slug,
    version: "1.0.0",
    main: "node_modules/expo/AppEntry.js",
    scripts: {
      "start": "expo start",
      "android": "expo start --android",
      "ios": "expo start --ios",
      "web": "expo start --web"
    },
    dependencies: {
      "expo": "~50.0.14",
      "expo-status-bar": "~1.11.1",
      "react": "18.2.0",
      "react-native": "0.73.6"
    },
    devDependencies: {
      "@babel/core": "^7.20.0"
    },
    private: true
  }, null, 2));

  // app.json
  zip.file("app.json", JSON.stringify({
    expo: {
      name: projectName,
      slug: slug,
      version: "1.0.0",
      orientation: "portrait",
      icon: "./assets/icon.png",
      userInterfaceStyle: "light",
      splash: {
        image: "./assets/splash.png",
        resizeMode: "contain",
        backgroundColor: "#ffffff"
      },
      ios: {
        supportsTablet: true
      },
      android: {
        adaptiveIcon: {
          foregroundImage: "./assets/adaptive-icon.png",
          backgroundColor: "#ffffff"
        }
      },
      web: {
        favicon: "./assets/favicon.png"
      }
    }
  }, null, 2));

  // babel.config.js
  zip.file("babel.config.js", `module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
  };
};`);

  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, `${slug}-expo-project.zip`);
}
