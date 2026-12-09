Limpopo Farmer Support Portal (LFSP)

A web portal for registering smallholder farmers and managing their applications for agricultural support grants, modelled on the Comprehensive Agricultural Support Programme (CASP) process used by provincial departments of agriculture.

Status: proof of concept. Built as an intern initiative at SITA to show what a digital farmer register and grant-tracking system could look like for the Limpopo Department of Agriculture. It is not production-ready. See Known limitations.

What it does

Farmers register themselves and upload their supporting documents. Extension officers verify them and log farm visits. District coordinators review grant applications and move them through a defined pipeline. Provincial administrators see province-wide numbers and manage staff accounts. Every status change on a grant application is recorded in an audit trail.

Features by role
Role	What they can do
Farmer	Self-register, keep their farm profile and produce up to date, upload documents, apply for a grant (once verified), track applications with a progress view and full history
Extension Officer	See farmers by district, review their documents, verify them, log site visits
District Coordinator	Work a review queue by status, view each farmer's details and CASP readiness checklist, move applications through the pipeline with notes, use the farm map
Provincial Admin	Dashboard (farmers per district, grant totals by status and type), farm map, create staff accounts

Only farmers can self-register. Officer, coordinator and admin accounts can only be created by an existing Provincial Admin.

CASP alignment

The system follows the published CASP process. The details below come from public guidance, which varies by province and year, so they must be confirmed against the department's own CASP policy before real use.

Five support categories: Infrastructure, Production Inputs, Mechanisation, Training, Market Access.
Document checklist: ID copy, proof of address and land tenure proof are required for verification. Proof of water access is recommended ("where applicable").
Lease term: leased land records an end date; the checklist flags leases with under 3 years remaining.
SA ID validation: the 13-digit ID is checked (format, Luhn checksum, valid birth date) and cross-checked against the entered date of birth. The ID also indicates citizenship and gender, used for the coordinator checklist and priority-group hints (women, youth).
Readiness checklist: an advisory summary for coordinators (verified, ID valid, documents on file, lease term, site visit). It never blocks a decision; the coordinator decides.

Thresholds such as the minimum lease term and the youth age limit are named constants in lfs-frontend/src/utils/casp.ts.

Tech stack
Layer	Technology
API	ASP.NET Core Web API (.NET 10), C#
Data	Entity Framework Core, SQL Server (LocalDB for development)
Auth	JWT bearer tokens, BCrypt password hashing, role-based authorization
Frontend	React, TypeScript, Vite, React Router, Axios
Map	Leaflet with OpenStreetMap tiles
Hosting and CI/CD	Azure (API), GitHub Actions
Repository layout
.
├── .github/workflows/                         # GitHub Actions (API deployment to Azure)
├── Limpopo Farmer Support Portal (LFSP).sln
├── Limpopo Farmer Support Portal (LFSP)/      # ASP.NET Core Web API
│   ├── Controllers/        # HTTP endpoints, role and ownership checks
│   ├── Services/           # Business rules (one service per area)
│   ├── Interfaces/         # Service contracts
│   ├── DTOs/               # Request and response shapes, grouped by area
│   ├── Enums/              # UserRole, GrantType, ApplicationStatus, ...
│   ├── Models/Entities/    # EF Core entities
│   ├── Data/               # ApplicationDbContext
│   ├── Helpers/            # South African ID number validation
│   ├── Migrations/         # EF Core migrations
│   └── Program.cs
└── lfs-frontend/                              # React + TypeScript app
    └── src/
        ├── api/            # One Axios module per backend area
        ├── components/     # Shared UI (common, layout, forms, documents, coordinator, admin)
        ├── context/        # Authentication context
        ├── hooks/          # useAuth, useAsyncData
        ├── pages/          # auth, farmer, officer, coordinator, admin
        ├── types/          # TypeScript mirrors of the backend DTOs
        └── utils/          # Formatting, SA ID parsing, CASP rules, workflow rules
Getting started
Prerequisites
Git
.NET 10 SDK
Node.js 20 or later
SQL Server LocalDB (installed with Visual Studio) or any SQL Server instance
The EF Core CLI: dotnet tool install --global dotnet-ef
1. Clone
powershell
git clone https://github.com/<your-username>/Limpopo-Farmers-Support-portal.git
cd Limpopo-Farmers-Support-portal
2. Set up the API
powershell
cd "Limpopo Farmer Support Portal (LFSP)"

Set the JWT signing key. It is deliberately not stored in appsettings.json, so it never enters Git. Generate a random key:

powershell
$bytes = New-Object byte[] 48
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)

and store it with .NET user-secrets (kept in your user profile, outside the repository):

powershell
dotnet user-secrets init
dotnet user-secrets set "Jwt:Key" "<paste-the-generated-key>"

The API refuses to start if Jwt:Key is missing or shorter than 32 characters.

Check the connection string in appsettings.json (ConnectionStrings:DefaultConnection). The default targets LocalDB and a database called FarmerPortalDb.

Create the database:

powershell
dotnet ef database update

This applies all migrations and seeds Limpopo's five districts: Capricorn, Vhembe, Mopani, Waterberg and Sekhukhune.

3. Create the first Provincial Admin

Staff accounts can only be created by an admin, so the very first admin has to be inserted directly.

Pick a password and generate its BCrypt hash. Temporarily add this line at the top of Program.cs, run the API once, copy the printed hash, then remove the line:
csharp
Console.WriteLine(BCrypt.Net.BCrypt.HashPassword("YourChosenPassword"));
Run this in SQL Server Management Studio against FarmerPortalDb:
sql
INSERT INTO Users (Email, PasswordHash, FullName, Phone, Role, CreatedAt)
VALUES ('admin@lfsp.gov.za', '<paste-bcrypt-hash>', 'Provincial Admin', '0800000000', 'ProvincialAdmin', GETUTCDATE());

Do not use a password you use elsewhere.

4. Run the API
powershell
dotnet run --launch-profile https

Note the HTTPS address it prints (for example https://localhost:7123). Swagger is available at /swagger in development. If the browser complains about the development certificate, run dotnet dev-certs https --trust once.

5. Run the frontend
powershell
cd ../lfs-frontend
npm install
Copy-Item .env.example .env

Edit .env so it points at your API's HTTPS address:

VITE_API_BASE_URL=https://localhost:7123/api

Then start it:

powershell
npm run dev

The API only accepts browser requests from the origins listed in the CORS policy in Program.cs (http://localhost:5173 and http://localhost:57227 by default). If Vite starts on another port, add that origin and restart the API. Vite reads .env only at startup, so restart npm run dev after editing it.

6. Try it end to end
Open the frontend and register a farmer (see the test ID numbers below).
As the farmer, upload an ID copy, proof of address and land tenure proof.
Sign in as the admin and create an Extension Officer and a District Coordinator (Staff, then Create account).
As the officer, open Verify Farmers, look at the documents and verify the farmer.
As the farmer, apply for a grant and watch the progress view.
As the coordinator, open the review queue, expand the farmer's details (readiness checklist) and move the application through each stage.
As the farmer again, open View history to see every step, who made it and when.
Test ID numbers

These are synthetic numbers that pass the checksum. They do not belong to real people.

ID number	Born	Notes
9001015800088	1 Jan 1990	Man
9506150123088	15 Jun 1995	Woman, youth
7811235071084	23 Nov 1978	Man
0103090456080	9 Mar 2001	Woman, youth

Latitude is negative in South Africa. Some test coordinates: Polokwane -23.9045, 29.4689, Thohoyandou -22.9456, 30.4850, Tzaneen -23.8333, 30.1667, Mokopane -24.1944, 29.0094.

Configuration
Setting	Where (local)	Purpose
Jwt:Key	user-secrets (never in Git)	Token signing key, 32+ characters
Jwt:Issuer, Jwt:Audience	appsettings.json	Token validation
ConnectionStrings:DefaultConnection	appsettings.json	SQL Server connection
FileStorage:RootPath	appsettings.json	Folder for uploaded documents. Empty means App_Data/uploads inside the API project
VITE_API_BASE_URL	lfs-frontend/.env (not in Git)	Where the frontend finds the API
Deployment (Azure)

The API is deployed to Azure by a GitHub Actions workflow (.github/workflows/main_lfs-backend.yml). It builds the API with the .NET 10 SDK and signs in to Azure with OpenID Connect (azure/login@v2), so no Azure password or publish profile is stored in the repository. The client, tenant and subscription IDs live in the repository's GitHub Actions secrets.

User-secrets and .env files only exist on a developer's computer, so everything the API needs must also be set on the Azure side (App Service, Environment variables). In Azure, a double underscore stands in for the colon:

Azure setting	Same as	Notes
Jwt__Key	Jwt:Key	Required. The API will not start without it
ConnectionStrings__DefaultConnection	ConnectionStrings:DefaultConnection	Point at your Azure SQL database
FileStorage__RootPath	FileStorage:RootPath	See below
Jwt__Issuer, Jwt__Audience	Jwt:Issuer, Jwt:Audience	Only if different from appsettings.json

Uploaded documents: with the default path, uploads would sit inside the deployed app folder, which a new deployment replaces. Point FileStorage__RootPath at persistent storage instead (on App Service that is the home area: D:\home\... on Windows, /home/... on Linux). If the API is ever scaled across several instances, write a blob-storage implementation of IFileStorageService.

Also needed for a deployed environment:

Add the deployed frontend's origin to the CORS policy in Program.cs.
Publishing the app does not change the database. Apply migrations to the Azure database separately (for example with dotnet ef migrations script --idempotent and running the script), unless your workflow includes a migration step.
Allow the App Service to reach the Azure SQL server (firewall or the "allow Azure services" option).
If you host the frontend, build it with npm run build (output in lfs-frontend/dist) and set VITE_API_BASE_URL to the deployed API address at build time, because Vite bakes it into the build.
Grant application workflow
Submitted -> Under Review -> Site Visit Scheduled -> Approved -> Disbursed
                  \                  \
                   +------ Rejected --+

Only these moves are allowed (Submitted to Under Review; Under Review to Site Visit Scheduled or Rejected; Site Visit Scheduled to Approved or Rejected; Approved to Disbursed). The API rejects anything else. Every move is written to ApplicationStatusHistories in the same database transaction as the change itself.

API overview

All routes are under /api. "Own" means the signed-in farmer's own record.

Area	Endpoint	Who
Auth	POST /auth/register-farmer	Anyone
	POST /auth/login	Anyone
	POST /auth/create-staff	Provincial Admin
Districts	GET /districts	Anyone (needed for the registration form)
	GET /districts/farmer-counts	Coordinator, Admin
Farmers	GET / PUT /farmers/me	Farmer
	GET /farmers/{id}, GET /farmers/district/{districtId}	Officer, Coordinator, Admin
	GET /farmers	Coordinator, Admin
	PATCH /farmers/{id}/verify	Officer, Admin (requires the three required documents)
	POST /farmers/{id}/produce	Farmer (own), Officer
Documents	POST / GET /farmers/me/documents	Farmer
	GET /farmers/{id}/documents	Officer, Coordinator, Admin
	GET /documents/{id}/file	Owner or staff
	DELETE /documents/{id}	Farmer (own, only while pending)
Visits	POST /visits, GET /visits/my-visits	Officer
	GET /visits/{id}, GET /visits/farmer/{id}	Farmer (own), staff
	PATCH /visits/{id}/status	Officer, Coordinator, Admin
Grants	POST /grant-applications	Verified farmer
	GET /grant-applications/my-applications	Farmer
	GET /grant-applications/{id}, GET .../{id}/history	Farmer (own), Coordinator, Admin
	GET /grant-applications/status/{status}	Coordinator, Admin
	PATCH /grant-applications/{id}/status	Coordinator, Admin
Security notes
Passwords are hashed with BCrypt. JWTs last 8 hours.
A farmer's id always comes from their token, never from the request body, so one farmer can't act on another's record.
The public registration endpoint always creates a Farmer. Staff roles can only be assigned by an admin.
Uploaded files are stored outside the web root and are only reachable through an authenticated endpoint that checks who is asking. File names on disk are random GUIDs. Content is checked against PDF, JPG and PNG signatures, not just the extension, and uploads are limited to 5 MB.
Documents can't be deleted once a farmer is verified, because they are the evidence for that decision.
The audit trail is append-only through the API: there is no endpoint that edits or deletes history.
Frontend route guards are a convenience. The API's role and ownership checks are the real protection.
Secrets are kept out of Git: the JWT key comes from user-secrets locally and from Azure settings when deployed, and CI signs in to Azure with OIDC instead of a stored credential.
Known limitations and roadmap

Not yet built

District scoping. Officers and coordinators can currently see every district. Restricting each to an assigned district is the most important security gap and is planned next.
Full application content. Applications currently carry a grant type and an amount (capped at R1,000,000 in this prototype as a placeholder, not an official ceiling). Project description, itemised budget and a business-plan upload are planned.
Site assessment workflow. Visits are logged separately and are not yet tied to a specific application or required before approval.
Funding windows. There are no application open and close dates yet.
Co-operatives and groups as applicants, and priority self-declarations such as disability and unemployed agricultural graduates (these need a POPIA lawful-basis review first).
Staff management. No staff list, deactivation or password reset, and no forced password change on first login.

Production concerns

Uploaded documents are not virus-scanned.
A POPIA review is needed: encryption at rest, retention policy, and an access log of who viewed which document.
Two coordinators acting on the same application at once are not guarded against (needs a row-version concurrency check).
OpenStreetMap's public tile server is fine for demos; production needs a proper tile provider.
There are no automated tests yet. Cross-role and cross-farmer access tests would be the first to add.
The CASP rules reflect published guidance, not the department's policy.
Development
powershell
# Database changes: create a new migration, never edit an applied one
dotnet ef migrations add <DescriptiveName>
dotnet ef database update

# Frontend type check
cd lfs-frontend
npx tsc --noEmit

Work on a branch per feature and merge through pull requests. A merge to main triggers the API deployment workflow, so keep main in a working state.

powershell
git checkout -b feature/short-description
git add -A
git commit -m "Say what the change does"
git push -u origin feature/short-description

Before committing, run git status and make sure no secrets or uploaded files are staged. App_Data/, .env and node_modules/ are in .gitignore.

Troubleshooting
Problem	Fix
Registration page says "Cannot reach the server"	Check the API is running, VITE_API_BASE_URL has the right HTTPS port, you restarted Vite after editing .env, and your frontend's port is in the CORS list in Program.cs
API fails with "Jwt:Key is missing or too short"	Locally: run the dotnet user-secrets set command from step 2 inside the API project folder. On Azure: add the Jwt__Key environment variable
Deployed API works but uploaded documents disappear after a deployment	FileStorage__RootPath is not pointing at persistent storage
Invalid column name or a missing table	Run dotnet ef database update (or apply the migration script to the Azure database)
Unable to create a DbContext	Check appsettings.json is valid JSON and run the command from the API project folder
Add-Migration is not recognized	That is a Visual Studio Package Manager Console command. In any other terminal use dotnet ef migrations add
Document upload fails with a path error	FileStorage:RootPath points at a folder or drive that doesn't exist. Leave it empty for the default
Map area is blank	The Leaflet stylesheet isn't loading, or the map container has no height
An officer can't verify a farmer	The farmer is missing one of the three required documents. The error message names which
Ownership
