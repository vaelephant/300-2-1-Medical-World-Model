# Clinical Experience Phase 1 Design

Approved implementation for APP-01 / APP-02 / APP-07.

## Scope

- Independent route `/clinical-experience` outside Studio sidebar layout
- Patient Journey scene with live `release:active` data
- Demo config with curated synthetic patients (default `SYN00027`)
- Placeholder navigation for later scenes

## Non-goals

- No model/training changes
- No new backend port
- No fake curves or random latent matrices

## Access

- App: `http://127.0.0.1:5173/clinical-experience`
- Presentation: `?mode=presentation&scene=journey`
