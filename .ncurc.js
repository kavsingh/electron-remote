/** @type {import('npm-check-updates').RunOptions} */
const config = {
	workspaces: true,
	target: (dependencyName) => {
		return dependencyName === "@types/node" ? "minor" : "latest";
	},
};

export default config;
