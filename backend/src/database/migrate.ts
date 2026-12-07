import { readFile } from "node:fs/promises";
import path from "node:path";
import { SequelizeStorage, Umzug } from "umzug";
import { sequelize } from "../config/database";

export const migrator = new Umzug({
  migrations: {
    // Resolves to backend/migrations from both src/ and dist/
    glob: ["V*.sql", { cwd: path.resolve(__dirname, "../../migrations") }],
    resolve: ({ name, path: file }) => ({
      name,
      up: async () => {
        const sql = await readFile(file!, "utf8");
        await sequelize.transaction((transaction) =>
          sequelize.query(sql, { transaction })
        );
      },
    }),
  },
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

if (require.main === module) {
  migrator.runAsCLI();
}
