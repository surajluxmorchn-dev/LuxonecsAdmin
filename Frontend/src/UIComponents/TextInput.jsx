
import React from "react";
import { Box, Field, Input } from "@chakra-ui/react";

function TextInput({
  label,
  placeholder,
  value,
  onChange,
  required = false,
  type = "text",
  disabled = false,
}) {
  return (
    <Box width="100%">
      <Field.Root required={required}>
        <Field.Label fontSize="sm" fontWeight="semibold" color="#344054">
          {label}
          {required && <Field.RequiredIndicator />}
        </Field.Label>

        <Input
          type={type}
          placeholder={placeholder}
          size="lg"
          borderRadius="lg"
          border="1px solid #d5e2dd"
          bg="white"
          color="#344054"
          fontSize="13px"
          px={4}
          value={value ?? ""}
          disabled={disabled}
          onChange={(event) => onChange?.(event.target.value)}
          _placeholder={{ color: "#98a2b3" }}
          _hover={{ borderColor: "#08735d" }}
          _focus={{
            borderColor: "#08735d",
            boxShadow: "0 0 0 2px rgba(8, 115, 93, 0.12)",
          }}
        />
      </Field.Root>
    </Box>
  );
}

export default React.memo(TextInput);
