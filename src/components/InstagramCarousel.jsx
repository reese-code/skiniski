import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { useSanityQuery } from '../lib/useSanityQuery.js'
import { homePageQuery, instagramPostsQuery } from '../lib/queries.js'
import { urlFor } from '../lib/sanity.js'

gsap.registerPlugin(Draggable, InertiaPlugin)

// Placeholder posts shown until real Instagram content is added in the Studio.
const PLACEHOLDER_POSTS = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]

function VideoCard({ src, poster }) {
  const [muted, setMuted] = useState(true)
  const videoRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [visible, setVisible] = useState(false)

  // Download the video and poster only once the card is close to the screen,
  // and play it only while it is.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting)
        if (entry.isIntersecting) setLoaded(true)
      },
      // scrollMargin reaches cards clipped off the sides of the carousel.
      { rootMargin: '200px', scrollMargin: '400px' },
    )
    observer.observe(videoRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!loaded) return
    // play() rejects if the browser blocks it; the poster stays up then.
    if (visible) video.play().catch(() => {})
    else video.pause()
  }, [loaded, visible])

  const toggleMute = (event) => {
    // The card may be wrapped in a link to the post; don't follow it.
    event.preventDefault()
    event.stopPropagation()
    setMuted((m) => !m)
  }

  return (
    <>
      <video
        ref={videoRef}
        src={loaded ? src : undefined}
        poster={loaded ? poster : undefined}
        preload="none"
        className="h-full w-full object-cover"
        muted={muted}
        loop
        playsInline
        draggable={false}
      />
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? 'Unmute video' : 'Mute video'}
        className="absolute bottom-3 right-3 flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_3px_9px_-2px_rgba(0,0,0,0.25)]"
      >
        <img
          src={muted ? '/volume-x.svg' : '/volume.svg'}
          alt=""
          className="h-[18px] w-[18px]"
          draggable={false}
        />
      </button>
    </>
  )
}

function InstagramCarousel() {
  const containerRef = useRef(null)
  const trackRef = useRef(null)
  const { data: homeData } = useSanityQuery(homePageQuery)
  const { data: posts } = useSanityQuery(instagramPostsQuery)

  const heading = homeData?.instagramHeading ?? 'As seen on #skiniski'

  const items =
    posts && posts.length > 0
      ? posts.map((post) => ({
          id: post._id,
          imageUrl: urlFor(post.image).width(720).url(),
          videoUrl: post.videoUrl,
          link: post.link,
        }))
      : PLACEHOLDER_POSTS

  // Tripled so the track can loop seamlessly: animating exactly one copy's
  // worth of pixel width (including its gaps) lands on an identical looking
  // position, so the infinite repeat/wrap snaps back unnoticed.
  const CARDS = useMemo(() => [...items, ...items, ...items], [items])

  useEffect(() => {
    const container = containerRef.current
    const track = trackRef.current
    const oneSetWidth = track.scrollWidth / 3
    const wrap = gsap.utils.wrap(-oneSetWidth, 0)

    const auto = gsap.to(track, {
      x: -oneSetWidth,
      duration: 25,
      ease: 'none',
      repeat: -1,
    })

    const [draggable] = Draggable.create(track, {
      type: 'x',
      inertia: true,
      onPress() {
        auto.pause()
      },
      onDrag() {
        this.x = wrap(this.x)
        gsap.set(track, { x: this.x })
      },
      onThrowUpdate() {
        this.x = wrap(this.x)
        gsap.set(track, { x: this.x })
      },
      onRelease() {
        if (!this.tween) auto.play()
      },
      onThrowComplete() {
        auto.play()
      },
    })

    const pause = () => auto.pause()
    const resume = () => {
      if (!draggable.isDragging && !draggable.isThrowing) auto.play()
    }

    container.addEventListener('mouseenter', pause)
    container.addEventListener('mouseleave', resume)

    return () => {
      auto.kill()
      draggable.kill()
      container.removeEventListener('mouseenter', pause)
      container.removeEventListener('mouseleave', resume)
    }
  }, [CARDS])

  return (
    <section className="py-20">
      <div className="mx-auto max-w-[1289px] px-5 text-left max-md:px-3">
        <h2>{heading}</h2>
      </div>

      <div ref={containerRef} className="mt-10 overflow-hidden">
        <div
          ref={trackRef}
          className="flex w-max cursor-grab gap-5 px-5 active:cursor-grabbing max-md:px-3"
        >
          {CARDS.map((post, index) => {
            const card = (
              <div
                className="relative aspect-[360/642] w-[360px] shrink-0 overflow-hidden rounded-2xl bg-dark max-md:rounded-xl"
              >
                {post.videoUrl ? (
                  <VideoCard src={post.videoUrl} poster={post.imageUrl} />
                ) : (
                  post.imageUrl && (
                  <img
                    src={post.imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  )
                )}
              </div>
            )

            return post.link ? (
              <a
                key={`${post.id}-${index}`}
                href={post.link}
                target="_blank"
                rel="noreferrer"
                className="shrink-0"
              >
                {card}
              </a>
            ) : (
              <div key={`${post.id}-${index}`}>{card}</div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default InstagramCarousel
