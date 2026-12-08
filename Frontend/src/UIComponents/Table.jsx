import React from "react";
import {
  Box,
  Center,
  Flex,
  Table as ChakraTable,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Inbox } from "lucide-react";

const PRIMARY = "#075b4b";
const PRIMARY_SOFT = "#eef6f3";
const PRIMARY_TINT = "#f8fbfa";
const BORDER = "#e6eeeb";

function Tables({ headers, data, maxH }) {
  const hasData = data && data.length > 0;

  return (
    <Box
      w="100%"
      maxW="100%"
      minW={0}
      bg="white"
      border={`1px solid ${BORDER}`}
      borderRadius="xl"
      overflow="hidden"
      boxShadow="0 1px 2px rgba(87, 212, 127, 0.04), 0 6px 20px -12px rgba(107, 224, 125, 0.08)"
     
    >
      <Box
        overflow="auto"
        maxH={maxH}
        css={{
          "&::-webkit-scrollbar": { height: "6px", width: "6px" },
          "&::-webkit-scrollbar-track": { background: "transparent" },
          "&::-webkit-scrollbar-thumb": {
            background: "#cfe2dc",
            borderRadius: "999px",
          },
          "&::-webkit-scrollbar-thumb:hover": { background: PRIMARY },
        }}
      >
        <ChakraTable.Root
          size="sm"
          variant="line"
          w="100%"
          css={{
            borderCollapse: "separate",
            borderSpacing: 0,

            /* Header */
            "& th": {
              position: "sticky",
              top: 0,
              zIndex: 1,
              padding: "12px 16px",
              background: PRIMARY_TINT,
              color: PRIMARY,
              fontSize: "11px",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              whiteSpace: "nowrap",
              border: "none",
              borderBottom: `1px solid ${BORDER}`,
            },

            "& td": {
              padding: "12px 16px",
              borderBottom: `1px solid ${PRIMARY_SOFT}`,
              verticalAlign: "middle",
              fontSize: "12px",
              lineHeight: "1.4",
              color: "#475569",
              whiteSpace: "nowrap",
              fontVariantNumeric: "tabular-nums",
              backgroundColor: "#ffffff",
              transition: "background-color 0.15s ease",
            },

            /* Hover */
            "& tbody tr:hover td": {
              backgroundColor: PRIMARY_TINT,
            },
            "& tbody tr td:first-of-type": {
              paddingLeft: "20px",
              boxShadow: "inset 2px 0 0 transparent",
            },
            "& tbody tr:hover td:first-of-type": {
              boxShadow: `inset 2px 0 0 ${PRIMARY}`,
            },
            "& th:first-of-type": { paddingLeft: "20px" },
            "& th:last-of-type, & td:last-of-type": { paddingRight: "20px" },

            "& tbody tr:last-child td": {
              borderBottom: "none",
            },
          }}
        >
          <ChakraTable.Header>
            <ChakraTable.Row>
              {headers.map((header, index) => (
                <ChakraTable.ColumnHeader
                  key={header.key || index}
                  textAlign={header.align || "left"}
                  minW={header.width}
                >
                  {header.label}
                </ChakraTable.ColumnHeader>
              ))}
            </ChakraTable.Row>
          </ChakraTable.Header>

          <ChakraTable.Body>
            {hasData ? (
              data.map((row, rowIndex) => (
                <ChakraTable.Row key={row.id || rowIndex}>
                  {headers.map((header, colIndex) => (
                    <ChakraTable.Cell
                      key={header.key || colIndex}
                      textAlign={header.align || "left"}
                      fontWeight={colIndex === 0 ? "600" : "400"}
                      color={colIndex === 0 ? "#0f172a" : "#475569"}
                      whiteSpace={header.wrap ? "normal" : "nowrap"}
                    >
                      {header.render
                        ? header.render(row[header.key], row)
                        : row[header.key]}
                    </ChakraTable.Cell>
                  ))}
                </ChakraTable.Row>
              ))
            ) : (
              <ChakraTable.Row>
                <ChakraTable.Cell
                  colSpan={headers.length}
                  py={14}
                  whiteSpace="normal"
                  bg="white !important"
                  boxShadow="none !important"
                >
                  <Center>
                    <VStack gap={3}>
                      <Center
                        w="48px"
                        h="48px"
                        borderRadius="full"
                        bg={PRIMARY_SOFT}
                        color={PRIMARY}
                        border={`1px solid ${BORDER}`}
                      >
                        <Inbox size={20} strokeWidth={1.75} />
                      </Center>
                      <Text fontSize="14px" fontWeight="600" color="#0f172a">
                        No records found
                      </Text>
                      <Text fontSize="12.5px" color="#64748b">
                        There is no data to display right now.
                      </Text>
                    </VStack>
                  </Center>
                </ChakraTable.Cell>
              </ChakraTable.Row>
            )}
          </ChakraTable.Body>
        </ChakraTable.Root>
      </Box>
    </Box>
  );
}

export default Tables;