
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

import { CheckCircle2 } from "lucide-react";

export default function SuccessPopup({
  open = false,
  onClose,
  title = "Created Successfully",
  message = "Your offer has been created successfully.",
  buttonLabel = "Done",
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
      closeOnEscape
      closeOnInteractOutside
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
            boxShadow="0 20px 50px rgba(23, 63, 53, 0.18)"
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
                  bg="#e0f1e8"
                  mb={5}
                >
                  <Box color="#08735d">
                    <CheckCircle2 size={38} />
                  </Box>
                </Flex>

                <Heading size="lg" color="#173f35">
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
                bg="#08735d"
                color="white"
                _hover={{ bg: "#065b4a" }}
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
