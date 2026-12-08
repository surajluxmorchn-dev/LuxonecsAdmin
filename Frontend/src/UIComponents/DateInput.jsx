import React from "react";
import { Box, Field, DatePicker, Portal } from "@chakra-ui/react";
import { LuCalendar } from "react-icons/lu";
import { parseDate } from "@internationalized/date";

function DateInput({
  label,
  value,
  onChange,
  min,
  showLabel = true,
}) {
  return (
    <Box width="100%">
      <Field.Root required={showLabel}>
        {showLabel && (
          <Field.Label
            fontSize="13px"
            fontWeight="semibold"
            color="#344054"
          >
            {label}
            <Field.RequiredIndicator />
          </Field.Label>
        )}

        <DatePicker.Root
          size="md"
          value={value ? [parseDate(value)] : []}
          min={min ? parseDate(min) : undefined}
          onValueChange={(details) =>
            onChange(details.value[0]?.toString() || "")
          }
        >
          <DatePicker.Control
            border="1px solid #d5e2dd"
            borderRadius="lg"
            bg="white"
            _focusWithin={{
              borderColor: "#08735d",
              boxShadow: "0 0 0 2px rgba(8,115,93,0.12)",
            }}
          >
            <DatePicker.Input
              placeholder="Select date"
              px={3}
              fontSize="13px"
            />

            <DatePicker.IndicatorGroup>
              <DatePicker.Trigger color="#08735d">
                <LuCalendar size={15} />
              </DatePicker.Trigger>
            </DatePicker.IndicatorGroup>
          </DatePicker.Control>

          <Portal>
            <DatePicker.Positioner>
              <DatePicker.Content>
                <DatePicker.View view="day">
                  <DatePicker.Header />
                  <DatePicker.DayTable />
                </DatePicker.View>

                <DatePicker.View view="month">
                  <DatePicker.Header />
                  <DatePicker.MonthTable />
                </DatePicker.View>

                <DatePicker.View view="year">
                  <DatePicker.Header />
                  <DatePicker.YearTable />
                </DatePicker.View>
              </DatePicker.Content>
            </DatePicker.Positioner>
          </Portal>
        </DatePicker.Root>
      </Field.Root>
    </Box>
  );
}

export default DateInput;