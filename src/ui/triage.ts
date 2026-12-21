/**
 * Before you trust this: the leaks that find people long before anyone attacks a cipher.
 * Written for someone whose adversary knows her: her passwords, her habits, her answers to
 * security questions, and sometimes has had her phone in his hands.
 * Each item says where to look. Nothing here is checked automatically; a browser cannot see
 * these settings. Ticks are saved inside the vault.
 */
export interface Check { id: string; t: string; why: string; where: string }
export const TRIAGE: { group: string; items: Check[] }[] = [
  { group: 'Where you are', items: [
    { id: 'findmy', t: 'Location sharing is off, or shared only with people you chose', why: 'Find My, Google Maps location sharing, Life360 and Snap Map keep running quietly for years.', where: 'iPhone: Settings → your name → Find My, and Find My app → People. Android: Google Maps → your picture → Location sharing.' },
    { id: 'tracker', t: 'You have checked for a tracker you did not place', why: 'AirTags and Tile-type tags fit in a bag lining, a car bumper or a child\'s toy.', where: 'iPhone alerts on unknown AirTags by itself. Android: Settings → Safety & emergency → Unknown tracker alerts → Scan now. Check the car and the kids\' things by hand too.' },
    { id: 'car', t: 'The car\'s app account is yours alone', why: 'Most newer cars report live location to an app. Whoever set up the account, or is on the loan or title, may still see it.', where: 'Look in the car\'s screen under connected services or account. Call the maker, say you need other users removed, and ask what the app shows.' },
    { id: 'plan', t: 'You know who can see the phone plan', why: 'The account holder on a shared plan can see who you called and texted and when, and can sometimes turn on location.', where: 'Sign in to the carrier account, or call. Moving your number to your own account is the clean fix.' },
  ] },
  { group: 'What copies itself', items: [
    { id: 'photos', t: 'Screenshots and photos are not syncing to a shared account', why: 'Evidence screenshots go to iCloud Photos or Google Photos on their own, and from there to every device signed in to that account, including an old tablet at his place.', where: 'iPhone: Settings → your name → iCloud → Photos, and Settings → your name to see every signed-in device. Google Photos → your picture → Photos settings → Backup, and partner sharing.' },
    { id: 'account', t: 'Your Apple or Google account is yours alone', why: 'A shared or once-shared account carries messages, photos, location, passwords and browser history.', where: 'Change the password from a device he has never held. Remove devices you do not recognise. Check recovery email and phone: those reset everything.' },
    { id: 'answers', t: 'Security questions no longer have true answers', why: 'He knows your first pet and your mother\'s maiden name.', where: 'Wherever a site asks, give a made-up answer and keep it in the Vault tab.' },
    { id: 'mail', t: 'No mail forwarding rule you did not make', why: 'A forwarding rule or filter copies every email silently, and survives a password change.', where: 'Gmail: Settings → See all settings → Forwarding, and Filters. Outlook: Settings → Mail → Forwarding, and Rules.' },
  ] },
  { group: 'This device', items: [
    { id: 'stalkerware', t: 'You have looked for apps you did not install', why: 'If the phone itself is watched, nothing typed on it is private, this vault included. No app can promise the phone is clean.', where: 'Read the full app list. Android: Settings → Accessibility and Device admin apps for anything unfamiliar. iPhone: Settings → General → VPN & Device Management for a profile you did not add. If in doubt, use a different device for this vault.' },
    { id: 'keyboard', t: 'The keyboard is not learning your passphrase', why: 'Predictive keyboards remember words you type and sync them. This app asks them not to; they do not always listen.', where: 'iPhone: Settings → General → Transfer or Reset → Reset → Reset Keyboard Dictionary. Android Gboard: Settings → Privacy → Delete learned words. Use the built-in keyboard, not an added one.' },
    { id: 'downloads', t: 'The Downloads folder is empty of exports', why: 'A bundle or backup you downloaded sits in Downloads, in Recents, and maybe in a cloud-synced folder, under whatever name it was saved with.', where: 'Move it where it is going, then delete it from Downloads and empty the trash. Exports here get plain names unless you tick the evidence box.' },
    { id: 'history', t: 'This page is not in history, tabs or bookmarks under a telling name', why: 'The cover says Scratchpad, but the address and how you got here can still tell a story.', where: 'Check history and synced tabs. A private window leaves less, but may also drop saved data when closed: check your backup first.' },
  ] },
  { group: 'This vault', items: [
    { id: 'second', t: 'The second vault has real, boring life in it', why: 'An empty vault convinces nobody. If you set one up, it has to look used.', where: 'Open it with its own phrase now and then. Put true, dull things in it by hand: appointments, lists, a login that does not matter.' },
    { id: 'shards', t: 'Shards are cut, handed out, and tested', why: 'Shards you never tried are a parachute you never packed.', where: 'Shards tab. Run the practice drill, then check your real ones.' },
    { id: 'backup', t: 'A backup exists somewhere that is not this device', why: 'A browser can clear its storage. A phone can be taken.', where: 'Anchor & Export tab → Download backup. It opens only with your phrase or your shards.' },
    { id: 'twice', t: 'You know the limit of the second vault', why: 'Someone who copies this device\'s storage on two different days can see that the half they cannot open has changed. It holds against a look, not against repeated copying.', where: 'Nothing to set. Know it.' },
  ] },
];
export const TRIAGE_IDS = TRIAGE.flatMap((g) => g.items.map((i) => i.id));
