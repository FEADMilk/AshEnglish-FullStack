import { IsString, IsEmail, IsEmpty } from 'class-validator';

export class CreateUserDto {
  @IsString()
  readonly name: string;

  @IsEmpty()
  @IsEmail()
  readonly email: string;

  @IsEmpty()
  @IsString()
  readonly password: string;
}
