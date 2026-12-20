/* eslint-disable @typescript-eslint/no-explicit-any -- seed data is written as plain objects and checked by Payload on save */
/**
 * Test content for the Contact page: page copy with guidance per business, six questions with real
 * tel: and mailto: links, three social cards and delivery wording. The office, phone and social
 * links come from Site settings (their defaults). Called from seed-pages.ts. Throwaway databases only.
 */
import type { Payload } from 'payload'

import { lexicalFromParagraphs } from './migrate/richtext'

type Upsert = (
  payload: Payload,
  collection: any,
  where: Record<string, unknown>,
  data: Record<string, unknown>,
) => Promise<{ id: number }>

type Deps = { upsert: Upsert; ctx: { disableRevalidate: boolean } }

const P = 'Pages: '

const GUIDANCE = [
  [
    'energy',
    'Tell us your location, the type of building and, for solar, your monthly electricity use in units (kWh).',
    'New CEMS Energy enquiry',
    'Where is the site and what do you want to power?',
  ],
  [
    'mep',
    'Tell us the building type, its size and which services you need designed.',
    'New CEMS MEP enquiry',
    'Tell us about the building.',
  ],
  [
    'om',
    'Tell us what facility you operate and what support you need.',
    'New CEMS O&M enquiry',
    'Tell us about the facility.',
  ],
  [
    'hospitality',
    'For a stay in Kalam, give your dates and number of guests. The hotel replies directly.',
    'New Florid Hotel Kalam enquiry',
    'Dates, guests and any special needs.',
  ],
  [
    'poultry',
    'Tell us the quantity and delivery location you need.',
    'New CEMS Poultry enquiry',
    'What do you need and where?',
  ],
  [
    'unsure',
    'Not sure who to ask? Describe what you need and we will pass it to the right team.',
    'New CEMS enquiry',
    'What can we help with?',
  ],
  [
    'careers',
    'Paste a link to your CV or LinkedIn profile and tell us which role interests you.',
    'New careers enquiry',
    'A link to your CV or LinkedIn, and the role you want.',
  ],
] as const

const FAQS: [string, string[]][] = [
  [
    'Where does CEMS work?',
    [
      'Our head office is in Peshawar. We work across Pakistan and our MEP team has designed projects abroad.',
    ],
  ],
  [
    'Which business should I contact?',
    [
      'Choose the business that fits your project. If you are not sure, choose “Not sure” in the form and we will pass your message to the right team.',
    ],
  ],
  [
    'Do you work with UN agencies and development partners?',
    ['Yes. We are happy to discuss frame agreements and task orders.'],
  ],
  [
    'Can you install solar for my home, factory or farm?',
    [
      'Yes. Send us your monthly electricity use and location, or call us on <a href="tel:+92917086780">091 7086780</a>.',
    ],
  ],
  [
    'How do I book a room at Florid Hotel Kalam?',
    [
      'Call the hotel on <a href="tel:+923152006466">0315 2006466</a> or email <a href="mailto:inquiries@floridhotels.com">inquiries@floridhotels.com</a>, or use the enquiry form on the hotel page.',
    ],
  ],
  [
    'Are you hiring?',
    [
      'We advertise openings as they arise. Follow us on LinkedIn, or choose “Careers” in the form above and send a link to your CV.',
    ],
  ],
]

export async function seedContactPage(payload: Payload, d: Deps): Promise<void> {
  const { upsert, ctx } = d
  const published = { _status: 'published' }

  for (const [i, [question, paragraphs]] of FAQS.entries()) {
    await upsert(
      payload,
      'faqs',
      { question: { equals: `${P}${question}` } },
      {
        question: `${P}${question}`,
        answer: lexicalFromParagraphs(paragraphs),
        page: 'contact',
        order: i + 1,
      },
    )
  }

  await payload.updateGlobal({
    slug: 'contact-page',
    overrideAccess: true,
    context: ctx,
    data: {
      hero: {
        title: 'Let’s talk about ',
        titleAccent: 'your project.',
        lead: 'Whether you are planning a solar system, designing a building or looking for a maintenance partner, we will connect you with the right CEMS team.',
      },
      quickCards: {
        callLabel: 'Call our office',
        emailLabel: 'Email us',
        visitLabel: 'Visit us',
        directionsLabel: 'Get directions',
      },
      form: {
        eyebrow: 'Send an enquiry',
        heading: 'Tell us what you need',
        lead: 'A few details help us send your message to the right person straight away. Fields marked * are required.',
      },
      guidance: GUIDANCE.map(([business, text, subject, messagePlaceholder]) => ({
        business,
        text,
        subject,
        messagePlaceholder,
      })),
      autoReplyWording: 'The team usually replies within two working days.',
      successMessage:
        'Thank you. Your message is with the right team and they will reply to the email address you gave.',
      errorMessage:
        'Something went wrong on our side. Your message is still in the form. Please try again.',
      social: {
        eyebrow: 'Follow CEMS',
        heading: 'Stay up to date with our work',
        lead: 'News, project updates and job openings from across our five businesses.',
      },
      socialCards: [
        {
          platform: 'linkedin',
          handle: 'Creative Engineering & Management Services',
          text: 'Projects, news and vacancies.',
        },
        { platform: 'facebook', handle: 'CEMS', text: 'Updates from our sites.' },
        { platform: 'instagram', handle: '@cems_2019', text: 'Photos from the field.' },
      ],
      hotel: {
        heading: 'Planning a stay in Kalam?',
        lead: 'Florid Hotel Kalam has its own reservations team. Contact the hotel directly for bookings, events and group stays.',
      },
      faq: {
        eyebrow: 'Questions',
        heading: 'Frequently asked questions',
        lead: 'Quick answers to the questions people ask us most.',
      },
      ...published,
    } as never,
  })

  await payload.updateGlobal({
    slug: 'privacy-page',
    overrideAccess: true,
    context: ctx,
    data: {
      title: 'Privacy notice',
      updated: '2026-12-01T12:00:00.000Z',
      body: lexicalFromParagraphs([
        'What we collect. When you send an enquiry or a job application through this website we store your name, email address, phone number (if you give one), your message, the business you chose, and for applications your CV. We also store the time you sent it, a one-way scrambled form of your IP address (it cannot be turned back into the address) and your browser type, to spot abuse.',
        'Why. We use these details only to reply to you and to handle your enquiry or application. We do not sell them or use them for marketing. The right business team and the CEMS head office can see them, and our email provider (Resend) delivers the messages for us.',
        'Spam protection. The forms use Cloudflare Turnstile, which checks that a person is sending the form. Turnstile may process your IP address and browser details for that check.',
        'Analytics. We use Vercel Web Analytics, which does not use cookies and does not follow you between sites. It counts page views and a few actions (such as sending an enquiry or downloading a document) without any personal details, and never includes what you typed in a form.',
        'How long we keep it. Enquiries and applications are kept for the period set in our website settings and then deleted. Ask us at any time to delete yours sooner.',
        'Write to <a href="mailto:connect@cemsglobal.org">connect@cemsglobal.org</a> to ask what we hold about you or to have it deleted.',
      ]),
      ...published,
    } as never,
  })
}
