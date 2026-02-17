import { MCPServer } from './server'

async function main() {
  const server = new MCPServer()
  await server.start()
}

main().catch((error) => {
  console.error('Failed to start server:', error)
  process.exit(1)
})
