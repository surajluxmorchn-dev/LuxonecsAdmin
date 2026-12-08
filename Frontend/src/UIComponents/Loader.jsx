
import {
  Box,
  Spinner,
  VStack,
} from "@chakra-ui/react";

import "../Components/style/loader.css";

export default function Loader({ open = false }) {
  if (!open) return null;

  return (
    <Box
      position="fixed"
      top="0"
      left="0"
      width="100vw"
      height="100vh"
      zIndex="99999"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="rgba(255, 255, 255, 0.25)"
      backdropFilter="blur(5px)"
      WebkitBackdropFilter="blur(5px)"
    >
      <VStack
        bg="white"
        border="1px solid #EAECF0"
        borderRadius="2xl"
        boxShadow="0 12px 35px rgba(16, 24, 40, 0.10)"
        p={8}
        gap={4}
      >
        <Spinner
          size="xl"
          color="#08735D"
          borderWidth="3px"
        />
      </VStack>
    </Box>
  );
}
