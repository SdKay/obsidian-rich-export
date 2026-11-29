import obsidianmd from 'eslint-plugin-obsidianmd';
import globals from 'globals';
import { defineConfig, globalIgnores } from 'eslint/config';

// `npm run lint` runs as part of `npm run build`, so a release is stopped here before the
// community-plugin review sees it. The review reports only a few findings as Error and the rest
// as Warning, and that split does not follow the severities of `recommended`. So every rule
// of `recommended` is lowered to a warning (shown, never blocking) and the findings the review
// has reported as Error are listed in BLOCKING. Add a rule there when a review reports it.
const BLOCKING = {
	'@microsoft/sdl/no-inner-html': 'error',
	'obsidianmd/no-static-styles-assignment': 'error',
};

// Keep `recommended` as it is, but turn every rule it sets to error into a warning. Rules it
// turns off stay off.
const recommended = obsidianmd.configs.recommended.map((config) => {
	if (!config.rules) return config;
	const rules = Object.fromEntries(
		Object.entries(config.rules).map(([name, setting]) => {
			const level = Array.isArray(setting) ? setting[0] : setting;
			if (level !== 'error' && level !== 2) return [name, setting];
			return [name, Array.isArray(setting) ? ['warn', ...setting.slice(1)] : 'warn'];
		})
	);
	return { ...config, rules };
});

export default defineConfig(
	globalIgnores(['node_modules', 'main.js', 'build', '*.mjs', 'src/frontend/dist', 'docker', '**/*.txt.js', '*.json']),
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node },
			parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
		},
	},
	...recommended,
	{ rules: BLOCKING },
);
