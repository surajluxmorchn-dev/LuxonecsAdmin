
import React from "react";
import {
  Box,
  Text,
  RadioGroup,
  SimpleGrid,
  HStack,
  Flex,
} from "@chakra-ui/react";

const DiscountTypeSelector = ({
  label = "Discount Type",
  value,
  onChange,
  options = [],
  mb = 5,
}) => {
  return (
    <Box mb={mb} width="100%">
      <Text
        fontSize="13px"
        fontWeight="600"
        color="#344054"
        mb={2}
      >
        {label}
        <Text as="span" color="#e35d6a"> *</Text>
      </Text>

      <RadioGroup.Root
        value={value}
        onValueChange={(details) => onChange(details.value)}
      >
        <SimpleGrid columns={2} gap={3}>
          {options.map((item) => {
            const selected = value === item.value;

            return (
              <Box
                key={item.value}
                minH="54px"
                border="1px solid"
                borderColor={selected ? "#08735d" : "#dce7e2"}
                bg={selected ? "#eff8f4" : "white"}
                borderRadius="10px"
                px={3}
                py={2}
                cursor="pointer"
                transition="all 0.2s ease"
                boxShadow={
                  selected
                    ? "0 0 0 2px rgba(8,115,93,0.07)"
                    : "none"
                }
                _hover={{
                  borderColor: "#08735d",
                  bg: selected ? "#eff8f4" : "#f8fbf9",
                }}
                onClick={() => onChange(item.value)}
              >
                <RadioGroup.Item
                  value={item.value}
                  width="100%"
                  display="flex"
                  alignItems="center"
                  cursor="pointer"
                >
                  <RadioGroup.ItemHiddenInput />

                  <HStack gap={2} flex="1" minW="0">
                    {item.symbol && (
                      <Flex
                        w="32px"
                        h="32px"
                        flexShrink={0}
                        align="center"
                        justify="center"
                        borderRadius="8px"
                        bg={selected ? "#08735d" : "#edf4f0"}
                        color={selected ? "white" : "#08735d"}
                        fontWeight="700"
                        fontSize="15px"
                      >
                        {item.symbol}
                      </Flex>
                    )}

                    <Box flex="1" minW="0">
                      <Text
                        fontSize="12px"
                        fontWeight="600"
                        color={selected ? "#075b4a" : "#344054"}
                        whiteSpace="nowrap"
                      >
                        {item.title}
                      </Text>

                      {item.description && (
                        <Text
                          fontSize="10px"
                          color="#84958d"
                          mt="1px"
                          lineHeight="1.3"
                        >
                          {item.description}
                        </Text>
                      )}
                    </Box>
                  </HStack>

                  <Box
                    ml={2}
                    flexShrink={0}
                    w="17px"
                    h="17px"
                    borderRadius="full"
                    border="1.5px solid"
                    borderColor={selected ? "#08735d" : "#cbd5d0"}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                  >
                    {selected && (
                      <Box
                        w="8px"
                        h="8px"
                        borderRadius="full"
                        bg="#08735d"
                      />
                    )}
                  </Box>
                </RadioGroup.Item>
              </Box>
            );
          })}
        </SimpleGrid>
      </RadioGroup.Root>
    </Box>
  );
};

export default DiscountTypeSelector;
