const { withProjectBuildGradle } = require('@expo/config-plugins');

module.exports = function withComposePlugin(config) {
  return withProjectBuildGradle(config, (config) => {
    if (config.modResults.language === 'groovy') {
      // Add the Compose plugin to buildscript dependencies
      config.modResults.contents = config.modResults.contents.replace(
        /dependencies\s*\{/,
        `dependencies {
        classpath("org.jetbrains.kotlin.plugin.compose:org.jetbrains.kotlin.plugin.compose.gradle.plugin:2.0.21")`
      );
    }
    return config;
  });
};
