# myPookies

A responsive one-page landing site for pet insurance and wellness tracking. It uses Node’s built-in HTTP server, so there are no package dependencies.

The hero video is the user-provided `public/assets/hero-pets.mp4`. The dog and cat tracker cards are a product concept informed by the publicly described GPS and wellness features at Tractive; this demo is not connected to Tractive hardware or services.

## Run locally

```sh
npm start
```

Then open [http://localhost:3000](http://localhost:3000). Set `PORT` to use a different port.

## Deploy

The site is prepared for Netlify Functions using `netlify.toml`. The publish directory is `public`; the functions directory is `netlify/functions`. The redirects keep the browser API paths unchanged. GitHub Pages alone cannot run the quote and health API routes.

After Netlify creates the site, it will show the DNS target for the custom domain. Add the DNS records Netlify specifies in Namecheap’s Advanced DNS settings. Don’t share Namecheap passwords or two-factor codes in chat.

## Demo API

- `POST /api/quote` accepts `{ "petType": "dog", "age": 3, "pinCode": "400001", "reimbursement": 80 }` and returns an illustrative estimate in INR.
- `GET /api/pets/poppy/health` and `GET /api/pets/miso/health` return sample dog and cat tracker data for weight, vet visits, vaccinations, sleep, temperature, and exercise/movement.

Both routes return demo data. Replace the quote calculation and sample wellness response in `server.js` and `netlify/functions` with your insurer and pet health data providers before using this for real quotes or records.
