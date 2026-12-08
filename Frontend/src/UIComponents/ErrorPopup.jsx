
import { useEffect } from "react";

import {
  Box,
  Button,
  Dialog,
  Flex,
  Heading,
  Portal,
  Text,
} from "@chakra-ui/react";

import { CircleX } from "lucide-react";

export default function ErrorPopup({
  open = false,
  onClose,
  title = "Something Went Wrong",
  message = "Unable to complete your request. Please try again.",
  buttonLabel = "Try Again",
  autoCloseMs = 4000,
}) {
  useEffect(() => {
    if (!open || !autoCloseMs) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, autoCloseMs);

    return () => clearTimeout(timer);
  }, [open, autoCloseMs, onClose]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => {
        if (!details.open) onClose?.();
      }}
      placement="center"
      motionPreset="scale"
    >
      <Portal>
        <Dialog.Backdrop
          bg="rgba(15, 23, 42, 0.35)"
          backdropFilter="blur(6px)"
        />

        <Dialog.Positioner>
          <Dialog.Content
            maxW="380px"
            mx={4}
            borderRadius="2xl"
            overflow="hidden"
            bg="white"
            boxShadow="0 20px 50px rgba(153, 27, 27, 0.15)"
          >
            <Dialog.Body px={6} pt={8} pb={4}>
              <Flex
                direction="column"
                align="center"
                textAlign="center"
              >
                <Flex
                  w="72px"
                  h="72px"
                  align="center"
                  justify="center"
                  borderRadius="full"
                  bg="#FEE2E2"
                  mb={5}
                >
                  <Box color="#DC2626">
                    <CircleX size={38} />
                  </Box>
                </Flex>

                <Heading size="lg" color="#991B1B">
                  {title}
                </Heading>

                <Text
                  mt={2}
                  fontSize="sm"
                  color="#758195"
                  lineHeight="1.6"
                >
                  {message}
                </Text>
              </Flex>
            </Dialog.Body>

            <Dialog.Footer px={6} pb={6} pt={2}>
              <Button
                w="100%"
                bg="#DC2626"
                color="white"
                _hover={{ bg: "#B91C1C" }}
                onClick={onClose}
              >
                {buttonLabel}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
