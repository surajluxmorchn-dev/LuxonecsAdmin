
import { Tooltip as ChakraTooltip } from '@chakra-ui/react'
import * as React from 'react'

export const Tooltip = React.forwardRef(function Tooltip(props, ref) {
  const {
    showArrow,
    children,
    disabled,
    portalled,
    content,
    contentProps,
    portalRef,
    ...rest
  } = props

  if (disabled) return children

  return (
    <ChakraTooltip
      {...rest}
      label={content}
      hasArrow={showArrow}
      shouldWrapChildren
    >
      {children}
    </ChakraTooltip>
  )
})
