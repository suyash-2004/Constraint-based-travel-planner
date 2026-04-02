require('dotenv').config();
const app = require('./app');
const { isHFConfigured } = require('./services/aiPlanner.service');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Celestial Voyager Server running on http://localhost:${PORT}`);
  console.log(`📡 CORS enabled for: ${process.env.CLIENT_URL}`);
  console.log(`🤖 HuggingFace AI: ${isHFConfigured() ? `Configured ✓ (${(process.env.HUGGINGFACE_API_URL || '').split('/models/')[1] || 'model'})` : 'Not configured (using fallback summary)'}`);
  console.log(`🗃️  Appwrite: ${process.env.APPWRITE_DATABASE_ID && process.env.APPWRITE_DATABASE_ID !== 'YOUR_DATABASE_ID_HERE' ? 'Configured ✓' : 'Not configured (save trips disabled)'}\n`);
});
