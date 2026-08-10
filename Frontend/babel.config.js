module.exports = function(api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { loose: false }]
    ],
    plugins: [
      // Explicitly set loose: false for these three plugins
      ['@babel/plugin-transform-class-properties', { loose: false }],
      ['@babel/plugin-transform-private-methods', { loose: false }],
      ['@babel/plugin-transform-private-property-in-object', { loose: false }],
      // Add the dotenv plugin to resolve @env imports
      ['module:react-native-dotenv', {
        moduleName: '@env',
        path: '.env',
        safe: false,
        allowUndefined: true,
      }]
    ]
  };
};