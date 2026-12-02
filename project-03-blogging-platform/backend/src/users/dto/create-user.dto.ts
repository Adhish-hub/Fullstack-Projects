import { Transform } from "class-transformer";

import { IsEmail, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from "class-validator";

export class CreateUserDto {
    @Transform(({value}) => 
      typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    name: string;

    @Transform(({value}) => 
      typeof value === "string" ? value.trim().toLowerCase() : value,
    )
    @IsEmail()
    @IsNotEmpty()
    @MaxLength(254)
    email: string;

    @IsOptional()
    @Transform(({value}) => 
      typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    @MaxLength(300)
    bio?: string;

    @IsOptional()
    @IsUrl()
    avatarUrl?: string;
}