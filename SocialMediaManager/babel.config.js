module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin',
      [
        'module-resolver',
        {
          root: ['./src'],
          alias: {
            '@': './src',
            '@/components': './src/presentation/components',
            '@/screens': './src/presentation/screens',
            '@/hooks': './src/presentation/hooks',
            '@/services': './src/data/services',
            '@/types': './src/shared/types',
            '@/utils': './src/shared/utils',
            '@/constants': './src/shared/constants',
            '@/core': './src/core'
          }
        }
      ]
    ]
  };
};