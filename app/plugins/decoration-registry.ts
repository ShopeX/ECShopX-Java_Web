import type { Component } from 'vue'
import '~/decoration-engine/styles/decoration-motion.css'
import Carousel from '~/decoration-engine/components/sections/Carousel.vue'
import ThumbHeroCarousel from '~/decoration-engine/components/sections/ThumbHeroCarousel.vue'
import LogoMarquee from '~/decoration-engine/components/sections/LogoMarquee.vue'
import AnnouncementBar from '~/decoration-engine/components/sections/AnnouncementBar.vue'
import DecorationFooterSection from '~/decoration-engine/components/sections/DecorationFooterSection.vue'
import DecorationHeaderSection from '~/decoration-engine/components/sections/DecorationHeaderSection.vue'
import ImageHotspot from '~/decoration-engine/components/sections/ImageHotspot.vue'
import ProductShelf from '~/decoration-engine/components/sections/ProductShelf.vue'
import ProductTabShelf from '~/decoration-engine/components/sections/ProductTabShelf.vue'
import Gallery from '~/decoration-engine/components/sections/Gallery.vue'
import Faq from '~/decoration-engine/components/sections/Faq.vue'
import VideoTutorial from '~/decoration-engine/components/sections/VideoTutorial.vue'

export type DecorationRegistry = Record<string, Component>

export const decorationRegistry: DecorationRegistry = {
  'announcement-bar': AnnouncementBar,
  header: DecorationHeaderSection,
  footer: DecorationFooterSection,
  carousel: Carousel,
  'main-carousel': Carousel,
  'thumb-hero-carousel': ThumbHeroCarousel,
  'logo-marquee': LogoMarquee,
  'image-hotspot': ImageHotspot,
  'product-shelf': ProductShelf,
  'product-tab-shelf': ProductTabShelf,
  gallery: Gallery,
  faq: Faq,
  'video-tutorial': VideoTutorial,
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.provide('decorationRegistry', decorationRegistry)
})
