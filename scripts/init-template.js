#!/usr/bin/env node

/**
 * Customer website template initialiser.
 *
 * Run this script once after cloning the template to replace placeholders
 * with a new customer's details.
 *
 * Usage:
 *   node scripts/init-template.js
 *
 * The script updates:
 *   - package.json name
 *   - README.md
 *   - .env.example defaults
 *   - SQL migrations (schema, bucket, trigger and policy names)
 *   - docs/ AGENTS.md
 *   - scripts/configure-twilio-webhook.ps1
 *   - brand.config.json (record of the choices made)
 */

import { createInterface } from 'node:readline'
import { readFile, writeFile, readdir, copyFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = resolve(__filename, '..')
const ROOT = resolve(__dirname, '..')

const useDefaults = process.argv.includes('--defaults') || process.env.INIT_TEMPLATE_NONINTERACTIVE === '1'

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
})

function question(prompt, defaultValue = '') {
  if (useDefaults) {
    console.log(`${prompt}: ${defaultValue}`)
    return Promise.resolve(defaultValue)
  }
  return new Promise((resolve) => {
    const text = defaultValue ? `${prompt} (${defaultValue}): ` : `${prompt}: `
    rl.question(text, (answer) => {
      resolve(answer.trim() || defaultValue)
    })
  })
}

function toSlug(input) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function toSafeIdentifier(input) {
  return input.replace(/[^a-zA-Z0-9_]/g, '_').replace(/^_+|_+$/g, '')
}

async function replaceInFile(filePath, replacements) {
  if (!existsSync(filePath)) return
  let content = await readFile(filePath, 'utf-8')
  for (const [search, replace] of replacements) {
    content = content.split(search).join(replace)
  }
  await writeFile(filePath, content, 'utf-8')
}

async function main() {
  console.log('\n=== Customer Website Template Initialiser ===\n')
  console.log('This will replace template placeholders with your customer details.\n')

  const repoName = await question('Repository / package name', 'acme-website')
  const businessName = await question('Business name', 'Acme Brokers')
  const businessTagline = await question('Business tagline', 'Finance made simple')
  const businessPhone = await question('Business phone', '+61 400 000 000')
  const businessEmail = await question('Business email', 'hello@example.com')
  const businessAddress = await question('Business address', 'Your City, Country')
  const principalName = await question('Principal / broker name', 'Your Name')
  const principalDirectPhone = await question('Principal direct mobile', '+61 400 000 001')
  const principalBio = await question(
    'Principal bio',
    'Principal broker with extensive experience helping clients find the right lending solution.',
  )
  const creditRepNumber = await question('Credit representative number', '000000')
  const aclNumber = await question('ACL number', '000000')
  const aggregatorName = await question('Aggregator name', 'Your Aggregator')
  const chatbotName = await question('Chatbot / assistant name', `${businessName} Assistant`)
  const deployDomain = await question('Deploy domain', 'https://your-domain.vercel.app')

  const defaultSchema = toSlug(businessName).replace(/-/g, '_')
  const schemaName = await question('Supabase schema name', defaultSchema)
  const defaultBucket = `${schemaName}-documents`
  const bucketName = await question('Supabase storage bucket name', defaultBucket)

  const julietAgentId = await question('Juliet / front-desk ElevenLabs agent ID', 'your-juliet-agent-id')
  const julietVoiceId = await question('Juliet / front-desk ElevenLabs voice ID', 'your-juliet-voice-id')
  const maximusAgentId = await question('Maximus / chief-of-staff ElevenLabs agent ID', 'your-maximus-agent-id')

  const safeBucketIdentifier = toSafeIdentifier(bucketName)
  const safeSchemaIdentifier = toSafeIdentifier(schemaName)

  const replacements = [
    ['__BUSINESS_NAME__', businessName],
    ['__BUSINESS_TAGLINE__', businessTagline],
    ['__BUSINESS_PHONE__', businessPhone],
    ['__BUSINESS_EMAIL__', businessEmail],
    ['__BUSINESS_ADDRESS__', businessAddress],
    ['__PRINCIPAL_NAME__', principalName],
    ['__PRINCIPAL_DIRECT_PHONE__', principalDirectPhone],
    ['__PRINCIPAL_BIO__', principalBio],
    ['__CREDIT_REP_NUMBER__', creditRepNumber],
    ['__ACL_NUMBER__', aclNumber],
    ['__AGGREGATOR_NAME__', aggregatorName],
    ['__CHATBOT_NAME__', chatbotName],
    ['__DEPLOY_DOMAIN__', deployDomain],
    ['__JULIET_AGENT_ID__', julietAgentId],
    ['__JULIET_VOICE_ID__', julietVoiceId],
    ['__MAXIMUS_AGENT_ID__', maximusAgentId],
    ['__CUSTOMER_SCHEMA__', schemaName],
    ['__CUSTOMER_BUCKET__', bucketName],
    [`__CUSTOMER_SCHEMA__-documents`, bucketName],
    [`trg___CUSTOMER_SCHEMA___`, `trg_${safeSchemaIdentifier}_`],
    [`__CUSTOMER_SCHEMA___documents`, `${safeBucketIdentifier}`],
  ]

  // Files that may contain placeholders. Source code is env-driven, so it is
  // intentionally not processed here; only structural/config/docs files are.
  const filesToProcess = [
    'package.json',
    '.env.example',
    'README.md',
    'AGENTS.md',
    'TEMPLATE.md',
    'public/manifest.json',
    'scripts/configure-twilio-webhook.ps1',
  ]

  for (const relativePath of filesToProcess) {
    await replaceInFile(resolve(ROOT, relativePath), replacements)
  }

  // Process all SQL migrations
  const migrationsDir = resolve(ROOT, 'supabase', 'migrations')
  const migrationFiles = existsSync(migrationsDir) ? await readdir(migrationsDir) : []
  for (const file of migrationFiles) {
    if (file.endsWith('.sql')) {
      await replaceInFile(resolve(migrationsDir, file), replacements)
    }
  }

  // Process docs
  const docsDir = resolve(ROOT, 'docs')
  const docFiles = existsSync(docsDir) ? await readdir(docsDir) : []
  for (const file of docFiles) {
    if (file.endsWith('.md')) {
      await replaceInFile(resolve(docsDir, file), replacements)
    }
  }

  // Copy .env.example to .env if one does not already exist so the customer
  // has a pre-filled starting point with their brand values.
  const envPath = resolve(ROOT, '.env')
  const envExamplePath = resolve(ROOT, '.env.example')
  if (!existsSync(envPath) && existsSync(envExamplePath)) {
    await copyFile(envExamplePath, envPath)
    console.log('\nCreated .env from .env.example. Remember to replace placeholder secrets with real values.')
  }

  // Update package.json name
  const packageJsonPath = resolve(ROOT, 'package.json')
  if (existsSync(packageJsonPath)) {
    const pkg = JSON.parse(await readFile(packageJsonPath, 'utf-8'))
    pkg.name = repoName
    await writeFile(packageJsonPath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8')
  }

  // Write brand.config.json
  const config = {
    repoName,
    businessName,
    businessTagline,
    businessPhone,
    businessEmail,
    businessAddress,
    principalName,
    principalDirectPhone,
    principalBio,
    creditRepNumber,
    aclNumber,
    aggregatorName,
    chatbotName,
    deployDomain,
    julietAgentId,
    julietVoiceId,
    maximusAgentId,
    schemaName,
    bucketName,
    generatedAt: new Date().toISOString(),
  }
  await writeFile(resolve(ROOT, 'brand.config.json'), JSON.stringify(config, null, 2) + '\n', 'utf-8')

  // Rename placeholder asset filenames if customer provided assets exist
  const publicDir = resolve(ROOT, 'public')
  if (existsSync(join(publicDir, 'logo.webp')) && existsSync(join(publicDir, 'logo.png'))) {
    console.log('\nPlaceholder assets exist at public/logo.{webp,png} and public/broker-photo.jpg.')
    console.log('Replace them with the customer logo and principal photo before deploying.')
  }

  console.log('\n✅ Template initialised for', businessName)
  console.log('Schema:', schemaName)
  console.log('Bucket:', bucketName)
  console.log('Domain:', deployDomain)
  console.log('\nNext steps:')
  console.log('1. Review .env.example and copy to .env with real values.')
  console.log('2. Replace public/logo.webp, public/logo.png and public/broker-photo.jpg with customer assets.')
  console.log('3. Run npm install && npm run build to verify.')
  console.log('4. Apply supabase/migrations/*.sql to the customer Supabase project.')
  console.log('5. Run scripts/configure-twilio-webhook.ps1 to configure Twilio webhooks.')

  rl.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
