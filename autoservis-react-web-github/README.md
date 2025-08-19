# Autoservis — React Web

- Klientë, makina, fatura (paguar/borxh)
- Raporte + printim për klient
- Ruajtje në LocalStorage
- Backup/Restore lokal (JSON)
- Monedha: ALL pa presje

## Nisja lokale
```bash
npm install
npm run dev
```

## Deploy automatik në GitHub Pages
1) Krijo repo në GitHub dhe ngarko këtë projekt.
2) Shko te **Settings → Pages** dhe te *Build and deployment* zgjidh **GitHub Actions**.
3) Ruaj. Çdo push në `main` do ndërtojë dhe publikojë faqen.
4) Linku shfaqet te **Settings → Pages**.

## Alternativë: Vercel/Netlify
Build: `npm run build` • Output: `dist`.
