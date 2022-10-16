let tinymcePlugins = [];
const requireComponent = require.context('tinymce/plugins',  true, /\index.js$/)
requireComponent.keys().forEach(key => {
	let plugin = key.replace(/^\.\//, 'tinymce/plugins/').replace(/\/index.js$/, '')
	tinymcePlugins.concat(requireComponent(key))
})

export default tinymcePlugins;