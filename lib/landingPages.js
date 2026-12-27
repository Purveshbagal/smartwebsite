import { SITE } from './site';

/**
 * Local pages for Google. Each one must have its own useful content:
 * many near-copies for single keywords count as spam ("doorway pages") and can push the whole site down.
 */
export const LANDING_PAGES = [
  {
    slug: 'computer-shop-shevgaon',
    link: 'Computer Shop in Shevgaon',
    title: 'Computer Shop in Shevgaon | Desktops, Laptops, Printers',
    description: `Looking for the best computer shop in Shevgaon? Smart Computer, Meri Road: desktops, laptops, monitors, printers and on-site service. Call ${SITE.phone}.`,
    h1: 'Computer Shop in Shevgaon',
    intro: 'Desktops, laptops, monitors, printers and accessories on Meri Road, near Mansi Hospital.',
    productsTitle: 'Available at our shop',
    sections: [
      {
        h2: 'Everything for your computer in one shop',
        p: 'Smart Computer has 25+ years of experience. You can see the machine working before you buy it, ask questions, and compare options for your budget with our team.',
        list: ['Desktops for home, office, billing and studies', 'Second-hand and new laptops', 'Monitors, printers and printer ink', 'Keyboards, mouse, chargers, RAM and SSD', 'Upgrades, repairs and software installation'],
      },
      {
        h2: 'How to choose the best computer shop',
        p: 'Whichever shop you buy from, check these things first. They matter more than a small difference in price.',
        list: ['See the computer switched on and check its processor, RAM and storage', 'Ask how long the warranty is and what it covers', 'Ask who will repair it if there is a problem later', 'For a second-hand machine, ask about its battery, screen and keyboard', 'Take a bill'],
      },
    ],
    faq: [
      { q: 'Is the shop open on Sunday?', a: 'Yes. We are open every day, Monday to Sunday, from 9:30 AM to 8:00 PM.' },
      { q: 'Can someone come to my home or office?', a: `On-site service is available. Call ${SITE.phone} and tell us your area and the problem.` },
    ],
  },
  {
    slug: 'laptop-shop-shevgaon',
    link: 'Laptop Shop in Shevgaon',
    title: 'Laptop Shop in Shevgaon | Second-Hand & New Laptops',
    description: 'Laptop shop in Shevgaon with second-hand and new laptops from brands like HP and Dell. See price, processor, RAM, SSD and warranty online, then buy online or visit us.',
    h1: 'Laptop Shop in Shevgaon',
    intro: 'Quality-checked second-hand laptops and new laptops, with the price and full details of each one.',
    productsTitle: 'Laptops available now',
    categories: ['second-laptop', 'new-laptop'],
    sections: [
      {
        h2: 'Which laptop is right for you?',
        p: 'You do not always need the most expensive one. Tell us what work you do and we will suggest a suitable laptop.',
        list: ['Studies, internet and online classes: Core i3 or i5 with 8 GB RAM and an SSD', 'Office work, Excel and Tally: Core i5 with 8 GB RAM and a 256 GB SSD', 'Coding or many programs together: Core i5 or higher with 16 GB RAM', 'Design and video editing: 16 GB RAM or more; ask us about graphics'],
      },
      {
        h2: 'Second-hand or new laptop?',
        p: 'A second-hand business laptop often gives you a better processor and stronger body for the same money. A new laptop gives you a fresh battery and company warranty. We sell both, so you can compare them side by side.',
        list: ['Every second-hand laptop goes through a 40+ point check', 'Battery, screen, keyboard, ports and performance are tested', 'Condition and warranty are written on the product page'],
      },
    ],
    faq: [
      { q: 'Can RAM or SSD be increased later?', a: 'In many laptops, yes. Tell us the model and we will check what it supports before you buy.' },
      { q: 'Do second-hand laptops have a warranty?', a: 'The warranty is different for each laptop. It is written on the product page, and you can confirm it with us before you buy.' },
    ],
  },
  {
    slug: 'computer-shop-ahilyanagar',
    link: 'Computer Shop in Ahilyanagar (Ahmednagar)',
    title: 'Computer Shop in Ahilyanagar (Ahmednagar) District',
    description: 'Computer and laptop shop for Ahilyanagar (Ahmednagar) district. See laptops, desktops, monitors and printers with prices online, buy online, or visit Smart Computer in Shevgaon.',
    h1: 'Computer Shop in Ahilyanagar (Ahmednagar) District',
    intro: 'Our shop is in Shevgaon. See products and prices from anywhere in the district before you travel.',
    productsTitle: 'See prices before you visit',
    sections: [
      {
        h2: 'Coming from another taluka?',
        p: 'Ahmednagar is now called Ahilyanagar. Our shop is in Shevgaon taluka of the district. A little planning saves you a wasted trip:',
        list: ['Check the product and its price on this website', 'Call or WhatsApp us to confirm that it is in stock', 'Ask us to keep it ready for you to see', 'Come any day between 9:30 AM and 8:00 PM'],
      },
      {
        h2: 'Buy online from Smart Computer',
        p: 'You can also pay online. Your order number and its status are shown in My Orders.',
        list: ['Open a product and press Buy Now', 'Login or make a new account', 'Fill your name, mobile number and address', 'Pay by UPI, card or netbanking'],
      },
    ],
    faq: [
      { q: 'Do you have a branch in Ahilyanagar city?', a: `Our shop is in Shevgaon: ${SITE.address}.` },
      { q: 'How will I get a product I buy online?', a: `We contact you after the order to arrange delivery or pickup. To ask about your village or city first, call ${SITE.phone}.` },
      { q: 'Do you supply computers for offices, schools and shops?', a: 'Call or WhatsApp us with the number of computers and your budget, and we will tell you what is possible.' },
    ],
  },
];

export const getLandingPage = (slug) => LANDING_PAGES.find((p) => p.slug === slug);
