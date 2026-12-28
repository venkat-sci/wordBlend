import React, { useLayoutEffect, useState } from 'react'

// Glides a bar directly under the tile/word at `activeIndex`.
// `rowRef` points at the `.tile-row` that holds the tiles; the bar
// renders as the last child of the positioned `.tile-stage` wrapper so it
// never shifts the child index. Hidden when `activeIndex` is null/<0/>=
// the children count or the target tile has zero width (Review Focus #5).
// Re-measures on resize.
export function SlideIndicator({ rowRef, activeIndex }) {
  const [bar, setBar] = useState({ hidden: true, left: 0, top: 0, width: 0 })

  useLayoutEffect(() => {
    const update = () => {
      const row = rowRef.current
      if (!row || activeIndex == null || activeIndex < 0) {
        setBar({ hidden: true, left: 0, top: 0, width: 0 })
        return
      }
      const target = row.children[activeIndex]
      if (!target || target.offsetWidth === 0) {
        setBar({ hidden: true, left: 0, top: 0, width: 0 })
        return
      }
      // The bar sits just under the target tile, inside the tile row;
      // offsetLeft/offsetTop are relative to the positioned .tile-stage,
      // the same containing block the bar is positioned in.
      setBar({
        hidden: false,
        left: target.offsetLeft,
        top: target.offsetTop + target.offsetHeight,
        width: target.offsetWidth,
      })
    }

    update()
    window.addEventListener('resize', update)
    const stage = rowRef.current?.parentElement
    const ro = stage ? new ResizeObserver(update) : null
    if (ro && stage) ro.observe(stage)

    return () => {
      window.removeEventListener('resize', update)
      if (ro) ro.disconnect()
    }
  }, [activeIndex, rowRef])

  return (
    <span
      className="slide-bar"
      style={{
        display: bar.hidden ? 'none' : 'block',
        left: bar.left,
        top: bar.top,
        width: bar.width,
      }}
    />
  )
}
