# RealTone — 15-Minute Zero-Coding Launch Guide

Everything in this folder is already built and ready to go live for **₹0**. Follow these 4 steps:

## Step 1: Get Your Free Gemini API Key (2 minutes)
1. Go to **aistudio.google.com** and sign in with your Google account.
2. Click **Get API key** -> **Create API key** -> copy the key.

## Step 2: Put Your Code on GitHub (3 minutes)
1. Create a free account at **github.com**.
2. Click **New repository**, name it `realtone`, and click **Create repository**.
3. Click **uploading an existing file**, drag and drop all files/folders from this ZIP (`public/`, `api/`, `package.json`, `vercel.json`), and click **Commit changes**.

## Step 3: Deploy Live on Vercel for ₹0 (3 minutes)
1. Go to **vercel.com** and sign in with your GitHub account.
2. Click **Add New Project** -> select your `realtone` repo -> click **Import**.
3. Before clicking Deploy, open **Environment Variables**:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** *(paste your Gemini API key from Step 1)*
4. Click **Deploy**. In ~30 seconds, your app is live at `https://realtone-xxx.vercel.app`!

## Step 4: Connect Your Payment Links (5 minutes)
1. Create a free account on **Razorpay** (for India UPI/Cards in ₹) and/or **Dodo Payments** or **Gumroad** (for global $ USD).
2. Create 3 Payment Links / Products:
   - **Monthly Pro:** ₹299/mo ($9/mo) -> auto-email/thank-you message includes key `REALTONE-PRO-2026`
   - **6-Month Pass:** ₹1,349 ($39) -> includes key `REALTONE-6M-2026`
   - **1-Year Pro:** ₹2,149 ($65) -> includes key `REALTONE-1Y-2026`
3. Open `public/index.html`, find `CHECKOUT_URLS` near line 280, paste your 3 links, and save (Vercel auto-updates your live site in 20 seconds!).
