export interface HeroCardItem {
  id: string;
  label: string;
  category: string;
  variant: "tall" | "square";
  yOffset: number; // matches Figma Group 1 staggered vertical positions (relative to group top 369)
  imageSrc?: string;
  videoSrc?: string;
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  direction: "rtl" | "ltr";
  layout: "single" | "triple";
  media: {
    label: string;
    imageSrc?: string;
    videoSrc?: string;
  }[];
}

export interface SkillItem {
  id: string;
  name: string;
  iconSrc: string;
}

export interface SelectedWorkItem {
  id: string;
  title: string;
  category: string;
  mediaKind: "video" | "image" | "mixed";
  hoverColor: string;
  hoverGradient: string;
  href: string;
  imageSrc?: string;
  posters?: [string, string];
  videoSrc?: string;
}

const INSTAGRAM_PROFILE_URL =
  "https://www.instagram.com/satheem_visuals?evlk=MW42NDBpbzd3aXVzNQ%3D%3D&utm_source=qr";

export const SITE_CONFIG = {
  brandName: "Satheem Visuals",
  email: "mohamedsatheem28@gmail.com",
  whatsappNumber: "919500819934",
  whatsappMessage:
    "Hi Satheem! I saw your portfolio and would love to collaborate on a project.",
  get whatsappUrl() {
    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(
      this.whatsappMessage
    )}`;
  },
  navLinks: [
    { label: "About", target: "#about" },
    { label: "Services", target: "#services" },
    { label: "My Skills", target: "#skillset" },
    { label: "Selected works", target: "#selected-works" },
    { label: "Contact", target: "#footer" },
  ],
  socials: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/mohamed-satheem-m-7615a6352?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
    },
    {
      label: "Behance",
      href: "https://www.behance.net/",
    },
    {
      label: "Instagram",
      href: INSTAGRAM_PROFILE_URL,
    },
  ],
  hero: {
    eyebrow: "VIDEO EDITOR · GRAPHIC DESIGNER · VISUAL STORYTELLER",
    headline: "Hi! I’m Satheem",
    bio: "I create engaging videos and impactful visual designs that help brands, businesses, and creators bring their ideas to life.",
    tagline: "Visual Stories. Creative Impact.",
    primaryCta: "Explore My Work",
    secondaryCta: "Let's Collaborate",
    portraitSrc: "/images/portrait.png",
    logoSrc: "/images/dp-logo.png",
  },
  about: {
    index: "02",
    eyebrow: "A LITTLE INTRODUCTION",
    headline: "Turning ideas into visuals that stand out.",
    paragraphs: [
      "I'm a freelance video editor and graphic designer, creating engaging videos and creative designs for brands, businesses, and content creators.",
      "From Instagram Reels and Shorts to social media creatives, I bring ideas to life through visual design and motion.",
    ],
    statNumber: "20+",
    statLabel: "Video Projects & Design Projects",
  },
  servicesIntro: {
    index: "03",
    title: "SERVICES",
    summary:
      "From short-form content to long-form storytelling and graphic design, I create visuals that bring ideas to life.",
  },
  services: [
    {
      number: "01",
      title: "LONG-FORM VIDEO",
      description:
        "I shape longer videos into engaging viewing experiences through thoughtful editing, storytelling, sound, and pacing. Every cut is designed to keep the content clear and connected.",
      direction: "rtl",
      layout: "single",
      media: [{ label: "Long-Form Edit Preview" }],
    },
    {
      number: "02",
      title: "REELS & SHORTS",
      description:
        "I edit engaging short-form videos for Instagram Reels and YouTube Shorts, combining smooth transitions, pacing, and visual effects to keep viewers interested.",
      direction: "ltr",
      layout: "triple",
      media: [
        { label: "Reel 01" },
        { label: "Reel 02" },
        { label: "Reel 03" },
      ],
    },
    {
      number: "03",
      title: "GRAPHIC DESIGN",
      description:
        "I create eye-catching posters and social media creatives that combine typography, imagery, and composition to communicate messages with clarity and visual impact.",
      direction: "rtl",
      layout: "single",
      media: [{ label: "Poster & Creative Preview" }],
    },
  ] as ServiceItem[],
  skills: [
    {
      id: "illustrator",
      name: "Adobe Illustrator",
      iconSrc: "/images/skills/illustrator.png",
    },
    {
      id: "canva",
      name: "Canva",
      iconSrc: "/images/skills/canva.png",
    },
    {
      id: "premiere",
      name: "Adobe Premiere Pro",
      iconSrc: "/images/skills/premiere.png",
    },
    {
      id: "capcut",
      name: "CapCut",
      iconSrc: "/images/skills/capcut.png",
    },
    {
      id: "photoshop",
      name: "Adobe Photoshop",
      iconSrc: "/images/skills/photoshop.png",
    },
  ] as SkillItem[],
  // Exact 10-card sequence & staggered wave Y offsets from Figma Group 1 (2035:2392)
  // Square cards = Posters | Tall rectangular cards = Reels & Short Videos
  heroCards: [
    {
      id: "hc-10",
      label: "Poster 01",
      category: "Poster",
      variant: "square",
      yOffset: 202,
      imageSrc: "/posters/virat-kohli-82.jpg",
    },
    {
      id: "hc-9",
      label: "Mahindra Xylo",
      category: "Reels",
      variant: "tall",
      yOffset: 124,
      videoSrc: "/videos/mahindra-xylo.mp4",
    },
    {
      id: "hc-8",
      label: "Poster 02",
      category: "Poster",
      variant: "square",
      yOffset: 147,
      imageSrc: "/posters/avengers-doomsday.jpg",
    },
    {
      id: "hc-7",
      label: "Black Squad",
      category: "Shorts",
      variant: "tall",
      yOffset: 21,
      videoSrc: "/videos/black-squad-final.mp4",
    },
    {
      id: "hc-6",
      label: "Poster 03",
      category: "Poster",
      variant: "square",
      yOffset: 66,
      imageSrc: "/posters/kisthenics-800k.jpg",
    },
    {
      id: "hc-5",
      label: "Dindugal Re-Edit",
      category: "Reels",
      variant: "tall",
      yOffset: 89,
      videoSrc: "/videos/dindugal-re-edit.mp4",
    },
    {
      id: "hc-4",
      label: "Poster 04",
      category: "Poster",
      variant: "square",
      yOffset: 234,
      imageSrc: "/posters/peak-cinema-loading.jpg",
    },
    {
      id: "hc-3",
      label: "X500 Series",
      category: "Shorts",
      variant: "tall",
      yOffset: 65,
      videoSrc: "/videos/x500-series.mp4",
    },
    {
      id: "hc-2",
      label: "Poster 05",
      category: "Poster",
      variant: "square",
      yOffset: 76,
      imageSrc: "/posters/unstoppable-goat.jpg",
    },
    {
      id: "hc-1",
      label: "SLX Edit",
      category: "Reels",
      variant: "tall",
      yOffset: 0,
      videoSrc: "/videos/slx.mp4",
    },
  ] as HeroCardItem[],
  // Extra posters & videos used on the second half of the infinite Hero conveyor loop
  heroLoopExtraPosters: [
    "/posters/avengers-endgame-thanos.jpg",
    "/posters/akini-sirage-collage.jpg",
    "/posters/graphic-design-workshop-ps.jpg",
    "/posters/founder-mathesh-brandid.jpg",
    "/posters/merry-christmas-mgr.jpg",
  ],
  heroLoopExtraVideos: [
    "/videos/wedding-package.mp4",
    "/videos/black-squad.mp4",
    "/videos/black-squad-v2.mp4",
    "/videos/mahindra-xylo.mp4",
    "/videos/x500-series.mp4",
  ],
  // 6 Selected Works cards alternating:
  // Frame 1: 2 Posters | Frame 2: Reels | Frame 3: 2 Posters | Frame 4: Reels | Frame 5: 2 Posters | Frame 6: Reels
  selectedWorks: [
    {
      id: "work-1",
      title: "Sports & Cinema Posters",
      category: "Graphic Design Posters",
      mediaKind: "image",
      posters: [
        "/posters/virat-kohli-82.jpg",
        "/posters/avengers-doomsday.jpg",
      ],
      hoverColor: "#b30219",
      hoverGradient:
        "linear-gradient(160deg, rgba(179,2,25,0.72) 0%, rgba(18,18,18,0.88) 100%)",
      href: INSTAGRAM_PROFILE_URL,
    },
    {
      id: "work-2",
      title: "Brand Promotion",
      category: "Reels & Motion",
      mediaKind: "video",
      videoSrc: "/works/Brand%20Promotion.mp4",
      hoverColor: "#e11d48",
      hoverGradient:
        "linear-gradient(160deg, rgba(225,29,72,0.7) 0%, rgba(24,24,27,0.86) 100%)",
      href: INSTAGRAM_PROFILE_URL,
    },
    {
      id: "work-3",
      title: "Creator & Cinema Posters",
      category: "Graphic Design Posters",
      mediaKind: "image",
      posters: [
        "/posters/kisthenics-800k.jpg",
        "/posters/peak-cinema-loading.jpg",
      ],
      hoverColor: "#d97706",
      hoverGradient:
        "linear-gradient(160deg, rgba(217,119,6,0.68) 0%, rgba(18,18,18,0.88) 100%)",
      href: INSTAGRAM_PROFILE_URL,
    },
    {
      id: "work-4",
      title: "Tech Store Marketing",
      category: "Reels & Shorts",
      mediaKind: "video",
      videoSrc: "/works/Tech%20Srore%20Markting.mp4",
      hoverColor: "#7c3aed",
      hoverGradient:
        "linear-gradient(160deg, rgba(124,58,237,0.7) 0%, rgba(24,24,27,0.86) 100%)",
      href: INSTAGRAM_PROFILE_URL,
    },
    {
      id: "work-5",
      title: "Visual Art & Branding Posters",
      category: "Graphic Design Content",
      mediaKind: "image",
      posters: [
        "/posters/unstoppable-goat.jpg",
        "/posters/avengers-endgame-thanos.jpg",
      ],
      hoverColor: "#0284c7",
      hoverGradient:
        "linear-gradient(160deg, rgba(2,132,199,0.68) 0%, rgba(15,23,42,0.88) 100%)",
      href: INSTAGRAM_PROFILE_URL,
    },
    {
      id: "work-6",
      title: "Travels Promotion",
      category: "Reels & Video",
      mediaKind: "video",
      videoSrc: "/works/Travels%20Promotion.mp4",
      hoverColor: "#059669",
      hoverGradient:
        "linear-gradient(160deg, rgba(5,150,105,0.7) 0%, rgba(18,18,18,0.86) 100%)",
      href: INSTAGRAM_PROFILE_URL,
    },
  ] as SelectedWorkItem[],
};
