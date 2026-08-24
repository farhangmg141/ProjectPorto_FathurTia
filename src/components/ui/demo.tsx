import { Hero } from "./animated-hero"

function HeroDemo() {
  return (
    <div className="block">
      {/* Place your video at public/videos/hero.mp4 and pass the path below */}
      <Hero videoSrc="/videos/hero.mp4" />
    </div>
  )
}

export { HeroDemo }
