import { execSync } from "node:child_process"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))

/**
 * Reset DB ke kondisi seed awal (8 produk, produk #8 stok 8).
 * Dipanggil dari beforeAll/afterAll spec yang mutasi data.
 */
export function resetDatabase() {
  const backendDir = path.resolve(here, "..", "..", "backend")
  execSync("php artisan migrate:fresh --seed", {
    cwd: backendDir,
    stdio: "pipe",
    timeout: 60_000,
  })
}
