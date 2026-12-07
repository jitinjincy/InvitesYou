const INVITATION_DEFAULTS = {
  pageTitle: "Jitin & Jincy invites you",
  monogram: "JJ",
  eyebrow: "Together with our families",
  groom: "Jitin Jacob Gigi",
  groomParents: "son of Gigi Jacob & Jessy Gigi",
  groomHouse: "Puthettu House, Karikkattoor, Manimala",
  bride: "Jincy Mathew",
  brideParents: "daughter of Mathukutty Mathew & Jancy Mathukutty",
  brideHouse: "Muttathukunnel House, Anakkara, Idukki"
};

const CELEBRATIONS_CONFIG = {
  ...INVITATION_DEFAULTS,
  invitationNote: "invite you to celebrate our engagement and the holy sacrament of our marriage, and be part of our journey together."
};

const WEDDING_CONFIG = {
  ...INVITATION_DEFAULTS,
  invitationNote: "invite you to celebrate the holy sacrament of our marriage and be part of our journey together.",
  dateMain: "Saturday, January 16, 2027",
  timeSub: "10:30 AM IST",
  targetDateUtc: {
    year: 2027,
    monthIndex: 0,
    day: 16,
    hourUtc: 5,
    minuteUtc: 0,
    secondUtc: 0
  },
  itinerary: [
    {
      time: "10:30 AM",
      title: "Ceremonial Holy Mass",
      description: "Sacred matrimony blessing at Sacred Heart Church"
    },
    {
      time: "1:00 PM",
      title: "Traditional Feast",
      description: "Celebratory Kerala wedding lunch"
    },
    {
      time: "3:30 PM",
      title: "Family Gathering",
      description: "Evening tea, felicitations, and fellowship"
    }
  ],
  venue: {
    name: "Sacred Heart Church",
    address: "Karimpanakulam, Manimala\nKottayam District, Kerala 686544",
    mapSketchSrc: "assets/svg/wedding-locator.svg",
    mapSketchAlt: "Illustrated area locator for Sacred Heart Church, Karimpanakulam, showing Manimala, Ponthanpuzha and the direction towards Ranni / Erumeli. Not to scale.",
    directionsUrl: "https://maps.google.com/maps?cid=397362729158023501"
  },
  calendar: {
    title: "Wedding: Jitin & Jincy",
    description: "Holy Mass at 10:30 AM followed by feast and family gathering.",
    utcEndStr: "20270116T113000Z"
  }
};

const ENGAGEMENT_CONFIG = {
  ...INVITATION_DEFAULTS,
  invitationNote: "invite you to celebrate our engagement and be part of the beginning of our journey together.",
  dateMain: "Monday, January 4, 2027",
  timeSub: "11:30 AM IST",
  targetDateUtc: {
    year: 2027,
    monthIndex: 0,
    day: 4,
    hourUtc: 6,
    minuteUtc: 0,
    secondUtc: 0
  },
  itinerary: [
    {
      time: "11:30 AM",
      title: "Engagement Ceremony",
      description: "Exchange of rings and blessings from our families"
    },
    {
      time: "Afterwards",
      title: "Lunch & Fellowship",
      description: "Celebratory meal and time together with loved ones"
    }
  ],
  venue: {
    name: "St. Thomas Syro-Malabar Church",
    address: "Anakkara, Idukki\nKerala 685512",
    mapSketchSrc: "assets/svg/engagement-locator.svg",
    mapSketchAlt: "Illustrated area locator for St. Thomas Syro-Malabar Church in Anakkara, distinguishing the main Munnar-Kumily highway from the narrower Anakkara Road, with Puttady, Chellarcovil and Kumily marked. Not to scale.",
    directionsUrl: "https://maps.google.com/maps?cid=12303846520093016879"
  },
  calendar: {
    title: "Engagement: Jitin & Jincy",
    description: "Engagement ceremony at 11:30 AM followed by lunch and fellowship.",
    utcEndStr: "20270104T090000Z"
  }
};
