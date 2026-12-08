import React from 'react';
import { Box, NativeSelect } from '@chakra-ui/react';

function Dropdown({
  value,
  onChange,
  options,
  width = '150px',
  placeholder,
}) {
  return (
    <Box flex={`0 0 ${width}`}>
      <NativeSelect.Root size="md">
        <NativeSelect.Field
          value={value}
          onChange={(e) => onChange(e.target.value)}
          h="44px"
          px={3}
          borderRadius="8px"
          bg="white"
          border="1px solid #d5e2dd"
          color="#344054"
          fontSize="xs"
          fontWeight="medium"
          cursor="pointer"
          appearance="none"
          _hover={{ borderColor: '#075d4b' }}
          _focus={{
            borderColor: '#075d4b',
            boxShadow: '0 0 0 2px rgba(7, 93, 75, 0.12)',
            outline: 'none',
          }}
        >
          {placeholder && (
            <option value={placeholder}>{placeholder}</option>
          )}

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect.Field>

        <NativeSelect.Indicator color="#075d4b" />
      </NativeSelect.Root>
    </Box>
  );
}

export default Dropdown;