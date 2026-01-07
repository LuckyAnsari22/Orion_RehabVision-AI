# 🚀 GitHub Push Guide

## Step-by-Step Instructions to Push Your Project to GitHub

### ⚠️ IMPORTANT: Remove API Key First!

Before pushing, we need to secure your API key:

1. **Open** `src/services/geminiService.js`
2. **Find line 4** that says:
   ```javascript
   const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "AIzaSy...";
   ```
3. **Change it to**:
   ```javascript
   const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";
   ```
4. **Create `.env` file** in project root:
   ```
   EXPO_PUBLIC_GEMINI_API_KEY=AIzaSyDEkINiqv1OTTIQV258jS0NSkRf98cIVAk
   ```

---

## 📋 Commands to Run (Copy & Paste)

### Step 1: Initialize Git Repository

Open your terminal in the project folder and run:

```bash
cd "d:/Orion_RehabVision AI/rehab-vision-ai"
git init
git add .
git commit -m "Initial commit: RehabVision AI - AI-powered physical therapy platform"
```

### Step 2: Create GitHub Repository

**Option A: Using GitHub CLI (Recommended)**

```bash
# Install GitHub CLI if you haven't
# Visit: https://cli.github.com/

# Login to GitHub
gh auth login

# Create repository and push
gh repo create rehab-vision-ai --public --source=. --remote=origin --push
```

**Option B: Manual Method**

1. Go to https://github.com/new
2. Repository name: `rehab-vision-ai`
3. Description: "AI-powered physical therapy platform with real-time pose detection"
4. Choose Public or Private
5. **DO NOT** initialize with README (we already have one)
6. Click "Create repository"

Then run:

```bash
git remote add origin https://github.com/LuckyAnsari22/rehab-vision-ai.git
git branch -M main
git push -u origin main
```

### Step 3: Enter Credentials When Prompted

When Git asks for credentials:
- **Username**: LuckyAnsari22
- **Password**: Use a **Personal Access Token** (NOT your GitHub password)

---

## 🔑 Creating a Personal Access Token (Safer than Password!)

**Why?** GitHub no longer accepts passwords for Git operations. You need a token.

### Steps:

1. **Go to**: https://github.com/settings/tokens
2. **Click**: "Generate new token" → "Generate new token (classic)"
3. **Note**: "RehabVision AI - Git Access"
4. **Expiration**: Choose 90 days or No expiration
5. **Select scopes**:
   - ✅ `repo` (Full control of private repositories)
6. **Click**: "Generate token"
7. **COPY THE TOKEN** (you won't see it again!)
8. **Use this token** instead of your password when Git asks

---

## 🎯 Quick Push (All-in-One Script)

Save this as `push-to-github.sh` and run it:

```bash
#!/bin/bash

echo "🔧 Preparing RehabVision AI for GitHub..."

# Navigate to project
cd "d:/Orion_RehabVision AI/rehab-vision-ai"

# Initialize git if not already done
if [ ! -d ".git" ]; then
    echo "📦 Initializing Git repository..."
    git init
fi

# Add all files
echo "➕ Adding files..."
git add .

# Commit
echo "💾 Creating commit..."
git commit -m "Initial commit: RehabVision AI platform with pose detection and AI coaching"

# Add remote (update URL if needed)
echo "🔗 Adding remote..."
git remote add origin https://github.com/LuckyAnsari22/rehab-vision-ai.git 2>/dev/null || echo "Remote already exists"

# Push
echo "🚀 Pushing to GitHub..."
git branch -M main
git push -u origin main

echo "✅ Done! Check https://github.com/LuckyAnsari22/rehab-vision-ai"
```

Run with:
```bash
bash push-to-github.sh
```

---

## ✅ Verification Checklist

After pushing, verify:

- [ ] Repository exists at https://github.com/LuckyAnsari22/rehab-vision-ai
- [ ] README.md is displayed on the main page
- [ ] `.env` file is **NOT** visible (should be in .gitignore)
- [ ] API key is **NOT** visible in `src/services/geminiService.js`
- [ ] All code files are present

---

## 🐛 Troubleshooting

### Error: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/LuckyAnsari22/rehab-vision-ai.git
```

### Error: "Authentication failed"
- Make sure you're using a **Personal Access Token**, not your password
- Check token has `repo` scope
- Verify username is correct: `LuckyAnsari22`

### Error: "Repository not found"
- Create the repository on GitHub first
- Make sure the URL matches your username

### Want to update after first push?
```bash
git add .
git commit -m "Update: description of changes"
git push
```

---

## 🎉 Next Steps After Pushing

1. **Add topics** to your repo: `react-native`, `tensorflow`, `ai`, `healthcare`, `pose-detection`
2. **Add a license**: MIT License recommended
3. **Enable GitHub Pages** if you want to host the web version
4. **Add collaborators** if working with a team
5. **Set up GitHub Actions** for CI/CD (optional)

---

## 📞 Need Help?

If you encounter issues:
1. Check the error message carefully
2. Google the exact error
3. Ask on GitHub Discussions
4. Check Git documentation: https://git-scm.com/doc

---

**Ready to push? Follow the steps above! 🚀**
