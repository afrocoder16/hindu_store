// Single place for brand, contact and ordering details.
//
// TODO (confirm with the store): the address and hours come from public listings (Zabihah,
// Marshall Independent). The phone numbers and Cash App tag were given by the owner's team.
// Anything left empty is hidden on the site.
export const site = {
  name: 'Hindi Store',
  tagline: 'Quality cultural foods in downtown Marshall.',
  description: 'Hindi Store in Marshall, MN: groceries, deli, dine-in and carry-out. Order ahead by text and pay with Cash App.',
  address: '208 W Main St, Marshall, MN 56258',
  directionsUrl: 'https://www.google.com/maps/search/?api=1&query=Hindi+Store+208+W+Main+St+Marshall+MN',
  mapEmbedUrl: 'https://www.google.com/maps?q=208+W+Main+St,+Marshall,+MN+56258&output=embed',
  /**
   * Where the "Give us a review" button goes. This opens the store's Google Maps page, where customers
   * tap "Write a review". Swap in the store's direct review link when the owner has it.
   */
  reviewUrl: 'https://www.google.com/maps/search/?api=1&query=Hindi+Store+208+W+Main+St+Marshall+MN',
  /** Store landline. "Call us" dials it. It cannot receive texts. */
  phone: '507-929-3881',
  phoneDisplay: '(507) 929-3881',
  /** Cell number that receives text orders. E.164 format used for sms: links. */
  smsNumber: '+15075912088',
  smsDisplay: '(507) 591-2088',
  email: '',
  currency: '$',
  timeZone: 'America/Chicago',
  /** Store (grocery) hours, 24h "HH:MM". Same every day for now. */
  hours: { open: '10:00', close: '19:30' },
  /**
   * When the deli kitchen serves food, which is also when food can be ordered online.
   * `days` use 0 = Sunday ... 6 = Saturday, in the store's time zone. Food is not served on Sunday,
   * so food can't be ordered online on Sunday either (the store itself is still open).
   * The same rule drives the grey "Food served" bubbles, the checkout button, the ASAP option and the
   * pickup times (see src/lib/hours.ts), so changing it here changes everything.
   */
  food: { days: [1, 2, 3, 4, 5, 6], open: '11:00', close: '19:30' },
  /** Sales tax added at checkout, e.g. 0.07375. Left at 0 until the store confirms the rate. */
  taxRate: 0,
  /** Minutes the kitchen needs before the earliest pickup. */
  prepMinutes: 20,
  /** Cash App $cashtag, with or without the "$". Leave empty to hide the Cash App option. */
  cashTag: 'sadiasalah11',
  /** Social pages. Leave a link empty to hide it. */
  social: {
    instagram: 'https://www.instagram.com/hindistoremarshall.mn/',
    facebook: 'https://www.facebook.com/p/Hindi-store-deli-100063622808246/',
    tiktok: 'https://www.tiktok.com/t/ZTfSQh3D3/',
  },
  /** TODO (confirm with the store): how much notice catering and cake orders need. */
  catering: { notice: '2 days' },
  /** The plate shown in the featured section. `productId` must exist in data/products.ts. */
  special: {
    productId: 'fish-rice',
    label: "This week's plate",
    title: 'Tilapia fish over spiced rice',
    text: 'Crisp fried tilapia fillets on fragrant rice with peas, peppers and fresh herbs. Cooked to order at our deli counter.',
  },
  credit: { name: 'midvora.', url: 'https://midvora.com' },
};
