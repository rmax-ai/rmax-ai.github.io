// Use the browser's UUID generator for Three.js object identifiers only.
// Leave the renderer's other math and the installed dependency untouched.
let patched = false;
const result = await Bun.build({
    entrypoints: ['./solid.js'],
    minify: true,
    format: 'esm',
    plugins: [{
        name: 'native-object-uuids',
        setup(build) {
            build.onLoad({ filter: /\/three\/build\/three\.core\.js$/ }, async ({ path }) => {
                const source = await Bun.file(path).text();
                const generator = /^function generateUUID\(\) \{[\s\S]*?^\}/gm;
                if (source.match(generator)?.length !== 1) throw Error('Review Three.js UUID generator');
                patched = true;
                return {
                    loader: 'js',
                    contents: source.replace(generator, 'function generateUUID() { return crypto.randomUUID(); }'),
                };
            });
        },
    }],
});
if (!result.success || !patched || result.outputs.length !== 1) throw Error('Unexpected Orbit build');
const code = await result.outputs[0].text();
if (!code.includes('crypto.randomUUID()')) throw Error('Missing native UUID generator');
const license = await Bun.file('node_modules/three/LICENSE').text();
await Bun.write('../orbit/model.js', code + '\n/*!\n' + license + '\n*/\n');
