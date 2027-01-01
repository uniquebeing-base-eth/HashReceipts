# HashReceipts

Build HashReceipt

Product tagline

Every transaction has a story. Give it a receipt.

1. Product overview

Build HashReceipt, a simple, beautiful and privacy-focused onchain receipt generator, starting with Base.

HashReceipt allows anyone to paste a transaction hash, retrieve the verified transaction details, customize the appearance of the receipt and download it in their preferred format.

The experience should be extremely straightforward:

Paste transaction hash → Generate receipt → Customize → Download.

The product must be Base-focused, with a strong visual identity inspired by the Base ecosystem.

No wallet connection, no account creation, no subscriptions and no unnecessary complexity.

2. Brand identity and visual direction

The application should have a recognizable Base-inspired identity.

Primary colours

* Base blue as the primary brand colour.
* White as the primary background.
* Light blue for secondary backgrounds and surfaces.
* Dark navy or near-black for readable text.
* Subtle blue gradients for selected elements and highlights.

Overall aesthetic

* Modern.
* Minimal.
* Premium.
* Friendly.
* Clean.
* Trustworthy.

Use beautiful typography, generous whitespace, elegant cards, subtle shadows, rounded corners and smooth interactions.

Avoid the appearance of a traditional banking application or an overly complicated Web3 dashboard.

The application should feel like a polished consumer product built for the Base ecosystem.

Use a suitable modern font for the main application interface. Typography should be one of the strongest parts of the design.

3. Homepage

The homepage should immediately explain what HashReceipt does.

Suggested headline:

Turn any Base transaction into a beautiful receipt.

Supporting text:

Paste a transaction hash, customize your receipt and download it in seconds. No wallet or account required.

Primary CTA:
Generate Receipt

Include a simple transaction hash input field.

Placeholder:
Paste your Base transaction hash…

Include a clear indication that Base Mainnet is currently supported.

Keep the homepage simple. Don’t overwhelm visitors with unnecessary sections.

4. Transaction verification

Initially support Base Mainnet.

When a user submits a transaction hash, retrieve and verify its details using Base RPC.

Use viem or an equivalent Ethereum-compatible library.

Extract the following information where available:

* Transaction hash.
* Sender address.
* Recipient address.
* Amount transferred.
* Token name.
* Token symbol.
* Transaction timestamp.
* Network.
* Transaction status.
* Block number.

Supported transactions

1. Native ETH transfers.
2. ERC-20 token transfers.

For ERC-20 transactions:

* Identify Transfer events.
* Correctly interpret token decimals.
* Retrieve token metadata.
* Handle multiple transfer events appropriately.

Transaction states

Handle:

* Successful transactions.
* Failed transactions.
* Pending transactions.
* Invalid transaction hashes.
* Transactions without supported transfer information.

Never generate a receipt that represents a failed transaction as a successful payment.

If a transaction contains multiple transfers, allow the user to select which supported transfer they want represented on the receipt.

Include a link to view the original transaction on BaseScan.

5. Receipt generation

Once transaction information is retrieved, automatically generate a receipt preview.

The receipt should look professional and resemble a real payment confirmation document.

Include:

* HashReceipt branding.
* Transaction status.
* Amount and currency.
* Sender.
* Recipient.
* Date and time.
* Transaction reference/hash.
* Network.
* Optional payment purpose.
* Optional sender and recipient display names.

Allow users to edit the receipt title.

Example:

PAYMENT RECEIPT

Amount: 25 USDC

From: John
To: Sarah

Purpose: Birthday Gift

Network: Base
Status: Successful

Transaction Reference: [Transaction hash]

Include a small Base network indicator and a clickable transaction verification link.

6. Receipt customization

This is one of the most important features.

Users should have creative control over the appearance of their receipts.

The application itself must retain its Base-inspired blue-and-white identity, but users should be free to design receipts using their preferred styles.

A. Templates

Provide multiple ready-made templates:

* Classic.
* Minimal.
* Luxury.
* Modern.
* Neon.
* Terminal.
* Pixel.
* Birthday.

Each template should have a distinct appearance.

B. Fonts and typography

Allow users to select different fonts for their receipts.

Include options from different font categories:

* Sans-serif.
* Serif.
* Monospace.
* Decorative.
* Modern display fonts.

Allow customization of:

* Font family.
* Font size.
* Font weight.
* Title typography.
* Body typography.
* Text alignment.

Use attractive, readable fonts. Avoid overwhelming users with too many unnecessary options.

C. Colours

Provide colour customization for:

* Background.
* Main text.
* Secondary text.
* Accent colours.
* Borders.
* Receipt headings.
* Highlighted amounts.

Include:

* Preset colour palettes.
* Colour picker.
* Custom HEX colour input.

D. Layout

Allow users to customize:

* Receipt frame.
* Border style.
* Corner radius.
* Background style.
* Spacing.
* Alignment.
* Receipt title.

E. Images and branding

Allow users to upload:

* Personal logos.
* Business logos.
* Small images.

Make sure uploaded images are processed locally in the browser and are not sent to a server.

F. Live preview

All customization changes should immediately reflect in the receipt preview.

Users should be able to experiment with different designs before downloading.

Make the customization interface easy to use on both mobile and desktop.

7. Download and export

Allow users to download their completed receipts in:

* PDF.
* PNG.
* JPG.

Ensure exported files preserve the appearance of the preview, including fonts, colours, borders and images.

The downloads should be high quality and suitable for:

* WhatsApp.
* Email.
* Social media.
* Personal records.
* Business records.

Provide a clear Download button.

8. Privacy and storage

HashReceipt must be privacy-first.

We do not store generated receipts on our servers.

Requirements:

* Generate receipts locally in the browser.
* Do not upload generated receipt files to a backend.
* No user registration.
* No receipt database.
* No permanent receipt hosting.
* No requirement to connect a wallet.

If temporary browser storage is used for drafts or customization preferences, automatically clear temporary receipt data after seven days.

Users download and retain their own receipts.

Transaction information should be retrieved when needed and not permanently stored by us.

Our principle: We generate receipts. We don’t collect or keep them.

9. Technical requirements

* Use the existing project stack and conventions.
* Build a responsive React-based interface if consistent with the existing project.
* Use viem or an equivalent library for Base transaction retrieval and parsing.
* Use Base RPC or a reliable Base-compatible RPC provider.
* Use browser-based PDF generation.
* Use browser-based image export.
* Support custom fonts in the generated exports.
* Avoid unnecessary backend infrastructure.
* Avoid paid services unless absolutely necessary.
* Keep components modular and maintainable.
* Preserve existing imports, paths and project conventions.

Do not introduce a database or storage infrastructure for receipts.

10. Important accuracy requirements

Clearly distinguish between information verified from the blockchain and information entered by users.

Blockchain-verified information

* Transaction hash.
* Transaction status.
* Sender address.
* Recipient address.
* Amount transferred.
* Token information where verified.
* Block timestamp.
* Network.

User-provided information

* Payment purpose.
* Sender display name.
* Recipient display name.
* Custom title.
* Description.
* Logo and images.

Do not claim that the blockchain independently verifies a purchase, invoice or commercial agreement.

The product generates an onchain transaction receipt, not an independently verified merchant invoice.

11. Mobile experience

A significant number of users will access HashReceipt from their phones.

Prioritize mobile usability.

* Large, accessible transaction input.
* Easy-to-use customization controls.
* Responsive receipt preview.
* Touch-friendly colour and font selectors.
* Simple download experience.
* No horizontal overflow.

On smaller screens, the customization panel and receipt preview should be arranged in a way that feels natural and easy to navigate.

12. Features explicitly excluded from the MVP

Do not build:

* User accounts.
* Wallet connections.
* Payment processing.
* Receipt hosting.
* Subscription systems.
* Accounting dashboards.
* Portfolio tracking.
* Multi-chain support.
* Complicated analytics.
* Social features.

Start with Base Mainnet.

We can expand to additional networks if users request them.

13. Final objective

Deliver a fully working HashReceipt MVP.

A user should be able to:

1. Visit HashReceipt.
2. Paste a Base transaction hash.
3. Retrieve accurate transaction details.
4. Generate a receipt automatically.
5. Customize fonts, colours, layouts and other visual elements.
6. Preview the receipt.
7. Download it as PDF, PNG or JPG.

The entire process should take seconds.

Final product philosophy

HashReceipt should be a small, useful everyday tool.

Don’t overengineer it.

Don’t turn it into a complicated Web3 application.

Prioritize functionality, speed, beautiful design, privacy and an excellent user experience.

Build the working product, not just a landing page or a visual prototype.
